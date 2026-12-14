import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Container, Row, Col, Card, Button, Form, ListGroup, Badge, InputGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faRoute, faCalendarAlt, faBus, faCheckCircle, faExclamationTriangle, faTimes } from '@fortawesome/free-solid-svg-icons';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';

import styles from './Relatorios.module.css';
import 'leaflet/dist/leaflet.css';
import RoutingMachine from '../components/RountingMachine';
import type { RouteInfo } from '../components/RountingMachine';
import type { PontoTrajeto } from '../types/pontoTrajeto';
import type { Trajeto } from '../types/trajeto';
import api from '../api/api';

interface Viagem {
  id: number;
  trajetoId: number;
  data: string;
  horaInicio: string;
  horaFim: string;
  veiculo: string;
  motorista: string;
  teveDesvio: boolean;
}

// Corrige o tamanho do Leaflet após a animação de entrada da coluna
const MapResizeAndBounds = ({ pontos, isVisible }: { pontos: PontoTrajeto[]; isVisible: boolean }) => {
  const map = useMap();

  useEffect(() => {
    if (isVisible) {
      // Aguarda a animação CSS (450ms) terminar para recalcular o tamanho do mapa
      const timer = setTimeout(() => {
        map.invalidateSize();
        if (pontos && pontos.length > 0) {
          const bounds = L.latLngBounds(pontos.map(p => [p.latitude, p.longitude]));
          map.fitBounds(bounds, { padding: [50, 50] });
        }
      }, 460);

      return () => clearTimeout(timer);
    }
  }, [pontos, isVisible, map]);

  return null;
};

function Relatorios() {
  const [rotas, setRotas] = useState<Trajeto[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedRoute, setSelectedRoute] = useState<Trajeto | null>(null);

  const [viagens, setViagens] = useState<Viagem[]>([]);
  const [selectedViagem, setSelectedViagem] = useState<Viagem | null>(null);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);

  const handleRouteInfo = useCallback((info: RouteInfo | null) => {
    setRouteInfo(info);
  }, []);

  const carregarRotas = useCallback(async () => {
    try {
      const response = await api.get('/trajeto/get-all');
      const trajetos: Trajeto[] = response.data.data.map((trajeto: any) => ({
        id: trajeto.id,
        nome: trajeto.nome,
        horarioInicio: trajeto.horarioInicio,
        horarioFinal: trajeto.horarioFinal,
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

  const rotasFiltradas = useMemo(() => {
    if (!searchTerm.trim()) return rotas;
    return rotas.filter(r =>
      r.nome.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [rotas, searchTerm]);

  const handleSelectRouteById = (trajetoId: number) => {
    const rotaEncontrada = rotas.find(r => r.id === trajetoId) || null;
    setSelectedRoute(rotaEncontrada);
    setSelectedViagem(null); // Esconde o mapa novamente ao trocar de rota

    if (rotaEncontrada) {
      // Mock temporário
      setViagens([
        {
          id: 101,
          trajetoId: rotaEncontrada.id,
          data: '10/12/2026',
          horaInicio: '07:00',
          horaFim: '07:48',
          veiculo: 'Ônibus 204 - Placa ABC-1234',
          motorista: 'Carlos Silva',
          teveDesvio: false,
        },
        {
          id: 102,
          trajetoId: rotaEncontrada.id,
          data: '10/12/2026',
          horaInicio: '12:00',
          horaFim: '13:05',
          veiculo: 'Ônibus 108 - Placa XYZ-9876',
          motorista: 'João Pereira',
          teveDesvio: true,
        }
      ]);
    } else {
      setViagens([]);
    }
  };

  const handleLimparFiltros = () => {
    setSearchTerm('');
    setSelectedRoute(null);
    setViagens([]);
    setSelectedViagem(null);
  };

  const showMap = Boolean(selectedRoute && selectedViagem);
  const pointsOnMap = showMap && selectedRoute ? selectedRoute.pontos : [];

  return (
    <div className={styles.routesPage} style={{ overflowX: 'hidden' }}>
      <Container fluid>
        {/* Centraliza a coluna de busca quando o mapa ainda não está visível */}
        <Row>
          
          {/* COLUNA DE BUSCA E LISTA DE VIAGENS */}
          <Col
            lg={showMap ? 4 : 12}
            md={showMap ? 5 : 12}
            className={`${styles.leftPanel} ${styles.animatedLeftCol}`}
          >
            <Card className="m-3 shadow-sm">
              <Card.Header className="bg-white fw-bold d-flex justify-content-between align-items-center">
                <span>
                  <FontAwesomeIcon icon={faRoute} className="me-2 text-primary" />
                  Relatório de Viagens
                </span>
                {(selectedRoute || searchTerm) && (
                  <Button
                    variant="link"
                    size="sm"
                    className="text-muted p-0 text-decoration-none"
                    onClick={handleLimparFiltros}
                  >
                    <FontAwesomeIcon icon={faTimes} className="me-1" />
                    Limpar
                  </Button>
                )}
              </Card.Header>

              <Card.Body>
                <Form.Group className="">
                  <Form.Label className="small text-muted mb-1">Pesquisar Rota</Form.Label>
                  <InputGroup>
                    <InputGroup.Text className="bg-light">
                      <FontAwesomeIcon icon={faSearch} className="text-muted" />
                    </InputGroup.Text>
                    <Form.Control
                      type="text"
                      placeholder="Digite o nome da linha ou bairro..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </InputGroup>
                </Form.Group>

                <Form.Group>
                  <Form.Label className="small text-muted mb-1">
                    Selecione a Rota ({rotasFiltradas.length} disponíveis)
                  </Form.Label>
                  <Form.Select
                    value={selectedRoute?.id || ''}
                    onChange={(e) => handleSelectRouteById(Number(e.target.value))}
                  >
                    <option value="">-- Escolha uma rota --</option>
                    {rotasFiltradas.map((rota) => (
                      <option key={rota.id} value={rota.id}>
                        {rota.nome} ({rota.horarioInicio?.slice(0, 5)} - {rota.horarioFinal?.slice(0, 5)})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Card.Body>
            </Card>

            {/* Lista de Viagens */}
            {selectedRoute && (
              <Card className="shadow-sm m-3">
                <Card.Header className="bg-white d-flex justify-content-between align-items-center">
                  <span className="fw-bold">Viagens Realizadas</span>
                  <Badge bg="secondary">{viagens.length}</Badge>
                </Card.Header>

                <ListGroup variant="flush" style={{ maxHeight: '55vh', overflowY: 'auto' }}>
                  {viagens.length === 0 ? (
                    <ListGroup.Item className="text-center text-muted py-4">
                      Nenhuma viagem registrada para esta rota.
                    </ListGroup.Item>
                  ) : (
                    viagens.map((viagem) => {
                      const isSelected = selectedViagem?.id === viagem.id;
                      return (
                        <ListGroup.Item
                          key={viagem.id}
                          action
                          active={isSelected}
                          onClick={() => setSelectedViagem(viagem)}
                          className="d-flex justify-content-between align-items-start py-3"
                        >
                          <div>
                            <div className="fw-bold mb-1">
                              <FontAwesomeIcon icon={faCalendarAlt} className="me-2" />
                              {viagem.data} • {viagem.horaInicio} às {viagem.horaFim}
                            </div>
                            <div className={`small ${isSelected ? 'text-light' : 'text-muted'}`}>
                              <FontAwesomeIcon icon={faBus} className="me-1" />
                              {viagem.veiculo}
                            </div>
                          </div>

                          <Badge bg={viagem.teveDesvio ? 'danger' : 'success'}>
                            <FontAwesomeIcon
                              icon={viagem.teveDesvio ? faExclamationTriangle : faCheckCircle}
                              className="me-1"
                            />
                            {viagem.teveDesvio ? 'Com Desvio' : 'Normal'}
                          </Badge>
                        </ListGroup.Item>
                      );
                    })
                  )}
                </ListGroup>
              </Card>
            )}
          </Col>

          {/* COLUNA DIREITA - MAPA (SÓ APARECE AO CLICAR NA VIAGEM) */}
          {showMap && (
            <Col lg={8} md={7} className={styles.rightPanel}>
              <div className={`${styles.mapWrapper} ${showMap ? styles.mapWrapperVisible : ''}`}>
                <MapContainer center={[-6.26, -36.52]} zoom={14} className={styles.mapContainer}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />
                  <MapResizeAndBounds pontos={pointsOnMap} isVisible={showMap} />
                  <RoutingMachine pontos={pointsOnMap} onRouteInfo={handleRouteInfo} />
                </MapContainer>

                {selectedRoute && selectedViagem && routeInfo && (
                  <div className={styles.mapInfoPanel}>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h6 className="mb-0">{selectedRoute.nome}</h6>
                      <div className="d-flex align-items-center gap-2">
                        <Badge bg={selectedViagem.teveDesvio ? 'danger' : 'success'}>
                          {selectedViagem.teveDesvio ? 'Desvio Detectado' : 'Trajeto Cumprido'}
                        </Badge>
                        {/* Botão opcional para fechar o mapa e voltar à visão focada */}
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          className="py-0 px-2"
                          onClick={() => setSelectedViagem(null)}
                          title="Fechar mapa"
                        >
                          <FontAwesomeIcon icon={faTimes} />
                        </Button>
                      </div>
                    </div>

                    <div className={styles.mapInfoGrid}>
                      <div>
                        <small>Data / Horário</small>
                        <strong>
                          {selectedViagem.data} ({selectedViagem.horaInicio} - {selectedViagem.horaFim})
                        </strong>
                      </div>

                      <div>
                        <small>Motorista</small>
                        <strong>{selectedViagem.motorista}</strong>
                      </div>

                      <div>
                        <small>Duração planejada</small>
                        <strong>{formatDuration(routeInfo.duration)}</strong>
                      </div>

                      <div>
                        <small>Distância planejada</small>
                        <strong>{(routeInfo.distance / 1000).toFixed(1)} km</strong>
                      </div>
                    </div>

                    <div className={styles.mapInfoFooter}>
                      Veículo: {selectedViagem.veiculo}
                    </div>
                  </div>
                )}
              </div>
            </Col>
          )}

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

export default Relatorios;
