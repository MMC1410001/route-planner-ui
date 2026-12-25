import { useEffect, useRef } from 'react';
import { OlaMaps } from 'olamaps-web-sdk';

export type OlaMapMarker = {
  lat: number;
  lng: number;
  label?: string;
};

type OlaMapViewProps = {
  apiKey: string;
  markers: OlaMapMarker[];
  geometry?: [number, number][];
  userLocation?: [number, number] | null;
};

export function OlaMapView({ apiKey, markers, geometry, userLocation }: OlaMapViewProps) {
  const mapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!mapRef.current || !apiKey) return;

    mapRef.current.innerHTML = '';
    const ola = new OlaMaps({ apiKey });
    const center: [number, number] =
      markers.length > 0
        ? [markers[0].lat, markers[0].lng]
        : userLocation
        ? [userLocation[0], userLocation[1]]
        : [0, 0];

    const mapInstance = ola.init({
      container: mapRef.current,
      center,
      zoom: 12,
    });
    markers.forEach((marker) => {
      if (!mapInstance || !('addMarker' in (mapInstance as Record<string, unknown>))) return;
      (mapInstance as { addMarker: (input: { position: [number, number]; label?: string }) => void }).addMarker({
        position: [marker.lat, marker.lng],
        label: marker.label,
      });
    });

    if (userLocation && mapInstance && 'addMarker' in (mapInstance as Record<string, unknown>)) {
      (mapInstance as { addMarker: (input: { position: [number, number]; label?: string }) => void }).addMarker({
        position: [userLocation[0], userLocation[1]],
        label: 'You',
      });
    }

    if (geometry && geometry.length > 0 && mapInstance && 'addPolyline' in (mapInstance as Record<string, unknown>)) {
      (mapInstance as { addPolyline: (input: { path: [number, number][]; color: string; width: number }) => void }).addPolyline({
        path: geometry,
        color: '#0077ff',
        width: 4,
      });
    }
  }, [apiKey, geometry, markers, userLocation]);

  return <div ref={mapRef} className="w-full h-96 rounded-lg border" />;
}
