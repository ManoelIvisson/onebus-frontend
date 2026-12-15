import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Button, Form, ListGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faEdit, faTrashAlt, faMapMarkerAlt, faDotCircle, faSave, faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L, { LatLng } from 'leaflet';

// --- IMPORTAÇÕES PARA DRAG AND DROP ---
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { SortablePointItem } from '../components/SorteablePontItem';

import styles from './Rotas.module.css';
import 'leaflet/dist/leaflet.css';
import RoutingMachine from '../components/RountingMachine';
import type { RouteInfo } from '../components/RountingMachine';
import type { PontoTrajeto } from '../types/pontoTrajeto';
import type { Trajeto } from '../types/trajeto';
import { useVeiculos } from '../hooks/useVeiculos';
import api from '../api/api';

const streetIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-grey.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});

// Componente para interações do mapa
const MapEvents = ({ onMapClick, isEditing }: {onMapClick: (event: any) => void, isEditing: boolean}) => {
  useMapEvents({ click(e) { if (isEditing) { onMapClick(e.latlng); } }, });
  return null;
};
// Componente para ajustar a visão do mapa
const ChangeMapView = ({ pontos }: {pontos: PontoTrajeto[]}) => {
    const map = useMap();
    useEffect(() => { 
        if (pontos && pontos.length > 0) { 
            const bounds = L.latLngBounds(pontos.map(p => [p.latitude, p.longitude])); 
            map.fitBounds(bounds, { padding: [50, 50] }); } 
    }, [pontos, map]);
  return null;
}

function Rotas() {
  const initialTrajeto: Trajeto = {
    id: 0,
    nome: "",
    pontos: [],
    horarioInicio: "",
    horarioFinal: "",
    veiculosIds: []
  }
  const [rotas, setRotas] = useState<Trajeto[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<Trajeto | null>(null);
  const [editingRoute, setEditingRoute] = useState<Trajeto | null>(null);
  const [pointType, setPointType] = useState('stop');
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const { veiculos } = useVeiculos();

    const handleRouteInfo = useCallback((info: RouteInfo | null) => {
      setRouteInfo(info);
    }, []);

  // --- CONFIGURAÇÃO DO DND-KIT ---
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleSelectRoute = (rota: Trajeto) => { setSelectedRoute(rota); setEditingRoute(null); };
  const handleStartNewRoute = () => { setSelectedRoute(null); setEditingRoute(initialTrajeto); };
  const handleEditRoute = (rota: Trajeto) => { 
      setSelectedRoute(rota);
      setEditingRoute({ ...rota });
    };
  const handleCancel = () => { setEditingRoute(null); setSelectedRoute(rotas[0] || null); };
  const handleFormChange = (e: React.ChangeEvent<any>) => { 
  const { name, value } = e.target; 
    setEditingRoute(prev => ({ 
      ...prev!, 
      [name]: value 
    })); 
  };

const handleSaveRoute = async () => {
  if (!editingRoute) return;

if (!editingRoute.nome.trim()) {
  alert('Informe o nome da rota.');
  return;
}

if (!editingRoute.horarioInicio || !editingRoute.horarioFinal) {
  alert('Informe os horários de início e término.');
  return;
}

if (editingRoute.pontos.length < 2) {
  alert('Adicione pelo menos dois pontos à rota.');
  return;
}

  try {
    const payload = {
      nome: editingRoute.nome,
      horario_inicio: editingRoute.horarioInicio,
      horario_final: editingRoute.horarioFinal,
      veiculos_ids: editingRoute.veiculosIds || [],
      pontos: editingRoute.pontos.map(p => ({
        latitude: p.latitude,
        longitude: p.longitude,
        e_origem: p.eOrigem,
        e_destino: p.eDestino
      }))
    };

    const isEditing = editingRoute.id !== 0;

    if (isEditing) {
      await api.put(`/trajeto/update/${editingRoute.id}`, payload);
    } else {
      await api.post('/trajeto/create', payload);
    }

    await carregarRotas();

    setEditingRoute(null);
    setSelectedRoute(null);

    alert(
      isEditing
        ? 'Trajeto atualizado com sucesso!'
        : 'Trajeto cadastrado com sucesso!'
    );

  } catch (error) {
    console.error('Erro ao cadastrar trajeto:', error);
    alert('Erro ao cadastrar trajeto.');
  }
};


  const handleMapClick = (latlng: LatLng) => {
    if (editingRoute) {
        console.log(latlng)
      const newPoint: PontoTrajeto = { id: editingRoute.pontos.length + 1, latitude: latlng.lat, longitude: latlng.lng, eOrigem: true, eDestino: false };
      setEditingRoute(prev => ({ ...prev!, pontos: [...prev!.pontos, newPoint] }));
    }
  };

  const handleRemovePoint = (indexToRemove: number) => {
    setEditingRoute(prev => ({
      ...prev!,
      pontos: prev!.pontos.filter((_, index:number) => index !== indexToRemove)
    }));
  };

  // --- NOVA FUNÇÃO: Lida com o fim do arraste ---
  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      setEditingRoute(prev => {
        const oldIndex = prev!.pontos.findIndex(p => p.id === active.id);
        const newIndex = prev!.pontos.findIndex(p => p.id === over.id);
        return { ...prev!, points: arrayMove(prev!.pontos, oldIndex, newIndex) };
      });
    }
  };

  const pointsOnMap = editingRoute ? editingRoute.pontos : (selectedRoute ? selectedRoute.pontos : []);

const handleDeleteRoute = async (rota: Trajeto) => {
  const confirmacao = window.confirm(
    `Tem certeza que deseja excluir a rota "${rota.nome}"?`
  );

  if (!confirmacao) return;

  try {
    await api.delete(`/trajeto/delete/${rota.id}`);

    await carregarRotas();

    if (selectedRoute?.id === rota.id) {
      setSelectedRoute(null);
    }

    alert('Rota excluída com sucesso!');

  } catch (error) {
    console.error('Erro ao excluir trajeto:', error);
    alert('Erro ao excluir a rota.');
  }
};

const carregarRotas = useCallback(async () => {
  try {
    const response = await api.get('/trajeto/get-all');

     const trajetos: Trajeto[] = response.data.data.map((trajeto: any) => ({
      id: trajeto.id,
      nome: trajeto.nome,
      horarioInicio: trajeto.horarioInicio,
      horarioFinal: trajeto.horarioFinal,
      veiculosIds: trajeto.veiculos ? trajeto.veiculos.map((v: any) => v.id) : [],
      pontos: trajeto.pontos.map((ponto: any) => ({
        id: ponto.id,
        latitude: Number(ponto.latitude),
        longitude: Number(ponto.longitude),
        eOrigem: ponto.eOrigem,
        eDestino: ponto.eDestino
      }))
    }));

    setRotas(trajetos);

  } catch (error) {
    console.error('Erro ao carregar trajetos:', error);
  }
}, []);

useEffect(() => {
  carregarRotas();
}, [carregarRotas]);

  return (
    <div className={styles.routesPage}>
      <Container fluid>
        <Row>
          {/* COLUNA ESQUERDA - LISTA E FORMULÁRIO */}
          <Col lg={4} className={styles.leftPanel}>
            {!editingRoute ? (
              // ... (Modo de visualização, com os botões de editar/excluir) ...
              <Card className={styles.panelCard}>
                <Card.Header className={styles.panelHeader}>
                  <h5 className={styles.panelTitle}>Rotas Cadastradas</h5>
                  <Button variant="primary" size="sm" onClick={handleStartNewRoute}><FontAwesomeIcon icon={faPlus} className="me-2" />Nova Rota</Button>
                </Card.Header>
                <ListGroup variant="flush" className={styles.routeList}>
                  {rotas.map(rota => (
                    <ListGroup.Item key={rota.id} action onClick={() => handleSelectRoute(rota)} active={selectedRoute?.id === rota.id} className="d-flex justify-content-between align-items-center">
                      <div>
                        <strong>{rota.nome}</strong>
                        <small className="d-block text-muted">{rota.pontos.length} pontos</small>
                      </div>
                      <div>
                        <Button variant="light" size="sm" className="me-2" onClick={(e) => { e.stopPropagation(); handleEditRoute(rota); }}><FontAwesomeIcon icon={faEdit} /></Button>
                        <Button
                          variant="light"
                          size="sm"
                          className={styles.deleteButton}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteRoute(rota);
                          }}
                        >
                          <FontAwesomeIcon icon={faTrashAlt} />
                        </Button>
                      </div>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              </Card>
            ) : (
              // --- MODO DE EDIÇÃO ATUALIZADO ---
              <Card className={styles.panelCard}>
                <Card.Header className={styles.panelHeader}>
                  <Button variant="light" size="sm" onClick={handleCancel} className="me-2"><FontAwesomeIcon icon={faArrowLeft} /></Button>
                  <h5 className={styles.panelTitle}>{editingRoute.nome ? 'Editar Rota' : 'Nova Rota'}</h5>
                </Card.Header>
                <Card.Body className={styles.formPanel}>
                  {/* ... (Formulário de nome, serviço, veículo como antes) ... */}
                  <Form>
                    <Form.Group className="mb-3"><Form.Label>Nome da Rota</Form.Label><Form.Control type="text" name="nome" value={editingRoute.nome} onChange={handleFormChange} /></Form.Group>
<Row>
    <Col>
      <Form.Group className="mb-3">
        <Form.Label>Horário de início</Form.Label>
        <Form.Control
          type="time"
          name="horarioInicio"
          value={editingRoute.horarioInicio}
          onChange={handleFormChange}
          required
        />
      </Form.Group>
    </Col>

    <Col>
      <Form.Group className="mb-3">
        <Form.Label>Horário final</Form.Label>
        <Form.Control
          type="time"
          name="horarioFinal"
          value={editingRoute.horarioFinal}
          onChange={handleFormChange}
          required
        />
      </Form.Group>
    </Col>
    <Form.Group className="mb-3">
  <Form.Label>Veículos Escalados para esta Rota</Form.Label>
  <div className="border rounded p-2" style={{ maxHeight: '140px', overflowY: 'auto' }}>
    {veiculos.length === 0 ? (
      <small className="text-muted">Nenhum veículo cadastrado.</small>
    ) : (
      veiculos.map((veiculo) => (
        <Form.Check
          key={veiculo.id}
          type="checkbox"
          id={`veiculo-${veiculo.id}`}
          label={`${veiculo.modelo} (${veiculo.placa})`}
          checked={editingRoute.veiculosIds?.includes(veiculo.id) || false}
          onChange={(e) => {
            const checked = e.target.checked;
            setEditingRoute((prev) => {
              const atuais = prev!.veiculosIds || [];
              const atualizados = checked
                ? [...atuais, veiculo.id]
                : atuais.filter((id) => id !== veiculo.id);
              return { ...prev!, veiculosIds: atualizados };
            });
          }}
        />
      ))
    )}
  </div>
</Form.Group>
  </Row>
                    <hr />
                    <Form.Group className="mb-3"><Form.Label>Adicionar Pontos</Form.Label><div className={styles.pointTypeSelector}><Form.Check type="radio" id="type-stop" label={<><FontAwesomeIcon icon={faMapMarkerAlt} className="text-danger" /> Parada</>} name="pointType" inline checked={pointType === 'stop'} onChange={() => setPointType('stop')} /><Form.Check type="radio" id="type-street" label={<><FontAwesomeIcon icon={faDotCircle} className="text-secondary" /> Rua</>} name="pointType" inline checked={pointType === 'street'} onChange={() => setPointType('street')} /></div></Form.Group>

                    {/* --- LISTA DE PONTOS REORDENÁVEL --- */}
                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                      <ListGroup className={styles.pointList}>
                        <SortableContext items={editingRoute.pontos} strategy={verticalListSortingStrategy}>
                          {editingRoute.pontos.map((point, index) => (
                            <SortablePointItem key={point.id} point={point} index={index} onRemove={handleRemovePoint} />
                          ))}
                        </SortableContext>
                      </ListGroup>
                    </DndContext>
                  </Form>
                </Card.Body>
                <Card.Footer className="text-end">
                  <Button variant="secondary" className="me-2" onClick={handleCancel}>Cancelar</Button>
                  <Button variant="primary" onClick={handleSaveRoute}><FontAwesomeIcon icon={faSave} className="me-2" />Salvar Rota</Button>
                </Card.Footer>
              </Card>
            )}
          </Col>

          {/* COLUNA DIREITA - MAPA */}
          <Col lg={8} className={styles.rightPanel}>
            <MapContainer center={[-6.26, -36.52]} zoom={14} className={styles.mapContainer}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />
              <MapEvents onMapClick={handleMapClick} isEditing={!!editingRoute} />
              <RoutingMachine pontos={pointsOnMap} isEditing={!!editingRoute} onRouteInfo={handleRouteInfo}/>
              {pointsOnMap.map((ponto) => (
                <Marker key={ponto.id} position={[ponto.latitude, ponto.longitude]} icon={streetIcon}  />
              ))}
              <ChangeMapView pontos={pointsOnMap} />
            </MapContainer>
            {selectedRoute && !editingRoute && routeInfo && (
              <div className={styles.mapInfoPanel}>
                <h6>{selectedRoute.nome}</h6>

                <div className={styles.mapInfoGrid}>
                  <div>
                    <small>Início</small>
                    <strong>
                      {selectedRoute.horarioInicio?.slice(0, 5)}
                    </strong>
                  </div>

                  <div>
                    <small>Horário final</small>
                    <strong>
                      {selectedRoute.horarioFinal?.slice(0, 5)}
                    </strong>
                  </div>

                  <div>
                    <small>Duração estimada</small>
                    <strong>
                      {formatDuration(routeInfo.duration)}
                    </strong>
                  </div>

                  <div>
                    <small>Distância</small>
                    <strong>
                      {(routeInfo.distance / 1000).toFixed(1)} km
                    </strong>
                  </div>
                </div>

                <div className={styles.mapInfoFooter}>
                  {selectedRoute.pontos.length} pontos cadastrados
                </div>
              </div>
            )}
          </Col>
        </Row>
      </Container>
    </div>
  );
}

const formatDuration = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.round((seconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}min`;
  }

  return `${minutes} min`;
};

export default Rotas;
