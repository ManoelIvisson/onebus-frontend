import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L, { type LatLngExpression } from 'leaflet'; 
import type { Veiculo } from '../types/veiculo';

function MudarVisaoMapa({ centro, zoom }: {centro: LatLngExpression | null, zoom: number}) {
    const mapa = useMap();
    useEffect(() => {
        if (centro) {
            mapa.flyTo(centro, zoom, {
                animate: true,
                duration: 1.5
            });
        }
    }, [centro, zoom, mapa]);
    return null;
}

const iconeVeiculo = L.divIcon({
    html: '<div class="vehicle-pin"><i class="fas fa-bus"></i></div>',
    className: 'vehicle-map-marker',
    iconSize: [40, 48],
    iconAnchor: [20, 48],
    popupAnchor: [0, -44]
});

const iconeInicio = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const iconeFinal = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});


function MapaVeiculos({ veiculos, veiculoSelecionado }: {veiculos: any, veiculoSelecionado: Veiculo | undefined}) {
    // Posição inicial do mapa (Centro de Currais Novos, RN)
    const posicaoInicial: LatLngExpression = [-6.2605, -36.52];
    const [centroMapa, setCentroMapa] = useState<LatLngExpression | null>(null);

    useEffect(() => {
      if (veiculoSelecionado) {
        setCentroMapa(veiculoSelecionado?.position)
      }
    }, [])

    return (
        <MapContainer center={posicaoInicial} zoom={13} style={{height: "100%", width: "100%"}}>
            <MudarVisaoMapa centro={centroMapa} zoom={veiculoSelecionado ? 16 : 13} />
            <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
               <Marker key={345435} position={["-6.255738", "-36.529804"]} icon={iconeVeiculo}>
                </Marker>
            {veiculos.map((veiculo: any) => (
                veiculo.coordenadaAtual &&
                <Marker key={veiculo.id} position={[veiculo.coordenadaAtual.latitude, veiculo.coordenadaAtual.longitude]} icon={iconeVeiculo}>
                    <Popup>
                        <b>{veiculo.modelo} ({veiculo.id})</b><br />
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    );
}

export { iconeVeiculo, iconeInicio, iconeFinal };
export default MapaVeiculos;
