
import { useEffect } from 'react';
import L from 'leaflet';
import { useMap } from 'react-leaflet';
import type { PontoTrajeto } from '../types/pontoTrajeto';
import api from '../api/api';

export interface RouteInfo {
  distance: number;
  duration: number;
}

interface RoutingMachineProps {
  pontos: PontoTrajeto[];
  isEditing?: boolean;
  onRouteInfo: (info: RouteInfo | null) => void;
}

const RoutingMachine = ({
  pontos,
  isEditing,
  onRouteInfo
}: RoutingMachineProps) => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    let cancelled = false;
    let polyline: L.Polyline | null = null;

    onRouteInfo(null);

    if (pontos.length < 2) return;

    const getRoute = async () => {
      try {
        const response = await api.post("/route", {
          coordinates: pontos.map(p => [
            p.longitude,
            p.latitude
          ])
        });

        if (cancelled) return;

        const route = response.data.routes[0];

        // Informações do percurso
        const { distance, duration } = route.summary;

        onRouteInfo({
          distance,
          duration
        });

        // Desenho da rota
        const geometry = route.geometry;

        const decoded: L.LatLngExpression[] =
          decodePolyline(geometry) as [number, number][];

        if (cancelled) return;

        polyline = L.polyline(decoded, {
          color: isEditing ? 'orange' : '#0d6efd',
          weight: 6,
          opacity: 0.8
        }).addTo(map);

        map.fitBounds(polyline.getBounds());

      } catch (error) {
        if (!cancelled) {
          console.error("Erro ao buscar rota:", error);
          onRouteInfo(null);
        }
      }
    };

    getRoute();

    return () => {
      cancelled = true;

      if (polyline) {
        map.removeLayer(polyline);
        polyline = null;
      }
    };

  }, [map, pontos, isEditing, onRouteInfo]);

  return null;
};

export default RoutingMachine;

// Função para decodificar polyline
function decodePolyline(encoded: string) {
  let points = [];
  let index = 0, lat = 0, lng = 0;

  while (index < encoded.length) {
    let b, shift = 0, result = 0;

    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);

    const dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
    lat += dlat;

    shift = 0;
    result = 0;

    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);

    const dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
    lng += dlng;

    points.push([lat / 1e5, lng / 1e5]);
  }

  return points;
}

