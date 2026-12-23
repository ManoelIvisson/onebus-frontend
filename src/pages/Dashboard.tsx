//import { Doughnut } from "react-chartjs-2";
import CardStatus from "../components/CardStatus";
import MapaVeiculos from "../components/MapaVeiculos";
//import styles from '../components/CardStatus.module.css'
import styles from './Dashboard.module.css'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { useEffect, useState } from "react";
import type { Veiculo } from "../types/veiculo";
import api from "../api/api";
import GraficoDoughnut from "../components/GraficoDoughnut";

ChartJS.register(ArcElement, Tooltip, Legend);

function Dashboard() {
  const [veiculoSelecionado, setVeiculoSelecionado] = useState<Veiculo | undefined>(undefined);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]); 
  const [veiculosAtivos, setVeiculosAtivos] = useState<Veiculo[]>([]);

  const handleVehicleSelect = (veiculo: any) => {
    if (!veiculo.coordenadaAtual) return;

      setVeiculoSelecionado({
        ...veiculo,
        position: [
          veiculo.coordenadaAtual.latitude,
          veiculo.coordenadaAtual.longitude,
        ],
      });
  }

  useEffect(() => {
    async function getVeiculosComPosicao() {
        try {
            const response = await api.get('/veiculo/get-all/coord-atual');
            setVeiculos(response.data.data);
        } catch (error) {
            console.error("Erro ao buscar veículos:", error);
        }
    }

    getVeiculosComPosicao();

    const interval = setInterval(getVeiculosComPosicao, 10000);

    return () => clearInterval(interval);
    }, []);

  useEffect(() => {
    setVeiculosAtivos(veiculos.filter(v => v.status == 'ativo'));
    console.log(veiculos)
  }, [veiculos])

  return (
    <div className="p-4">
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-8">
            <div className={`card ${styles.mainCard} shadow-sm border-0 rounded-4 h-100 d-flex flex-column overflow-hidden`}>
              <div className="card-header border-0 p-3 bg-white rounded-4">
                Localização da frota em tempo real
              </div>
              <div className="card-body flex-grow-1 p-0 overflow-hidden" style={{height: "400px"}}>
                <MapaVeiculos veiculos={veiculos} veiculoSelecionado={veiculoSelecionado} />
              </div>
            </div>
          </div>
          <div className="col-lg-4">
            <div className="h-100 d-flex-flex-column">
              <div className="row gap-2 flex-row justify-content-between">
                <CardStatus icone="fa-bus-side" titulo="Frota Total" valor={veiculos.length} cor="total"/>
                <CardStatus icone="fa-satellite-dish" titulo="Ativos" valor={veiculosAtivos.length} cor="online"/>
              </div>
              <div className={`card ${styles.mainCard} mt-4 flex-grow-1 d-flex flex-column`}>
                <div className="card-header">
                  Status dos veículos
                </div>
                <div className="card-body">
                  <GraficoDoughnut veiculos={veiculos} />
                </div>
              </div>
            </div>
            
          </div>
        </div>
        
<div className="row mt-4">
  <div className="col">
    <div className={`card ${styles.mainCard} border-0 shadow-sm`}>
      <div className="card-header bg-white border-0 p-4">
        <div className="d-flex justify-content-between align-items-center">
          <div>
            <h5 className="mb-1 fw-semibold">Veículos Ativos</h5>
            <small className="text-muted">
              Acompanhe os veículos da frota
            </small>
          </div>

          <span className="badge rounded-pill bg-success-subtle text-success px-3 py-2">
            {veiculosAtivos.length} ativos
          </span>
        </div>
      </div>

      <div className={`card-body p-0 ${styles.tableWrapper}`}>
        <div className="table-responsive">
          <table className={`table align-middle mb-0 ${styles.vehicleTable}`}>
            <thead>
              <tr>
                <th>VEÍCULO</th>
                <th>PLACA</th>
                <th>MOTORISTA</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {veiculosAtivos.map(v => (
                <tr
                  key={v.id}
                  onClick={() => handleVehicleSelect(v)}
                  className={veiculoSelecionado?.id === v.id ? styles.selectedRow : ''}
                >
                  <td>
                    <div className="d-flex align-items-center gap-3">
                      <div className={styles.vehicleIcon}>
                        <i className="fas fa-bus" />
                      </div>

                      <div>
                        <div className="fw-semibold">
                          Veículo #{v.id}
                        </div>
                        <small className="text-muted">
                          {v.modelo}
                        </small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span className="fw-medium">{v.placa}</span>
                  </td>

                  <td>
                    <span className="text-muted">Não informado</span>
                  </td>

                  <td>
                    <span className={styles.statusBadge}>
                      <span className={styles.statusDot} />
                      {v.status}
                    </span>
                  </td>
                </tr>
              ))}

              {veiculosAtivos.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-5 text-muted">
                    Nenhum veículo ativo no momento.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</div>

      </div>
    </div>
  )
}

export default Dashboard;
