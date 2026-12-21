"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet default icon paths broken by webpack
function fixLeafletIcons() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });
}

interface LocationRecord {
  id: string; lat: number; lng: number; source: string; createdAt: string;
}

interface SafeZone {
  id: string; name: string; lat: number; lng: number;
  radius: number; color: string;
}

interface Props {
  locations: LocationRecord[];
  safeZones: SafeZone[];
  currentPos: [number, number] | null;
  pickMode: boolean;
  onMapClick: (lat: number, lng: number) => void;
  pickedLatLng: [number, number] | null;
}

export default function MapPanel({
  locations, safeZones, currentPos, pickMode, onMapClick, pickedLatLng,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef       = useRef<L.Map | null>(null);
  const markersRef   = useRef<L.Layer[]>([]);
  const pickMarkerRef = useRef<L.Marker | null>(null);

  /* ── Init map ─────────────────────────────────────────────────── */
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    fixLeafletIcons();

    const defaultCenter: [number, number] = [-22.52, -44.1]; // Volta Redonda, RJ
    const map = L.map(containerRef.current, {
      center: defaultCenter,
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  /* ── Click handler ───────────────────────────────────────────── */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const handler = (e: L.LeafletMouseEvent) => {
      if (pickMode) onMapClick(e.latlng.lat, e.latlng.lng);
    };
    map.on("click", handler);
    map.getContainer().style.cursor = pickMode ? "crosshair" : "";
    return () => { map.off("click", handler); };
  }, [pickMode, onMapClick]);

  /* ── Draw layers (locations + safezones + currentPos) ─────────── */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear old layers
    markersRef.current.forEach(l => map.removeLayer(l));
    markersRef.current = [];

    // Safe zones
    safeZones.forEach(z => {
      const circle = L.circle([z.lat, z.lng], {
        radius: z.radius,
        color: z.color,
        fillColor: z.color,
        fillOpacity: 0.1,
        weight: 2,
      }).addTo(map);
      circle.bindTooltip(z.name, { permanent: false });
      markersRef.current.push(circle);

      const centerMark = L.circleMarker([z.lat, z.lng], {
        radius: 5, color: z.color, fillColor: z.color, fillOpacity: 0.8, weight: 2,
      }).addTo(map);
      markersRef.current.push(centerMark);
    });

    // Location trail (older positions, grey dots)
    locations.slice(1).forEach(l => {
      const dot = L.circleMarker([l.lat, l.lng], {
        radius: 4, color: "#6b7280", fillColor: "#6b7280", fillOpacity: 0.5, weight: 1,
      }).addTo(map);
      dot.bindPopup(`${l.source}<br/>${new Date(l.createdAt).toLocaleString("pt-BR")}`);
      markersRef.current.push(dot);
    });

    // Latest location (teal, larger)
    if (locations.length > 0) {
      const latest = locations[0];
      const marker = L.circleMarker([latest.lat, latest.lng], {
        radius: 9, color: "#0D9488", fillColor: "#0D9488", fillOpacity: 0.9, weight: 2,
      }).addTo(map);
      marker.bindPopup(`<strong>Última posição</strong><br/>${latest.source}<br/>${new Date(latest.createdAt).toLocaleString("pt-BR")}`);
      markersRef.current.push(marker);
      map.setView([latest.lat, latest.lng], map.getZoom());
    }

    // Current GPS position (blue pulsing circle)
    if (currentPos) {
      const pulse = L.circleMarker(currentPos, {
        radius: 10, color: "#3b82f6", fillColor: "#3b82f6", fillOpacity: 0.3, weight: 3,
      }).addTo(map);
      const dot = L.circleMarker(currentPos, {
        radius: 5, color: "#3b82f6", fillColor: "#3b82f6", fillOpacity: 1, weight: 1,
      }).addTo(map);
      markersRef.current.push(pulse, dot);
      map.setView(currentPos, 15);
    }
  }, [locations, safeZones, currentPos]);

  /* ── Pick mode marker ────────────────────────────────────────── */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (pickMarkerRef.current) {
      map.removeLayer(pickMarkerRef.current);
      pickMarkerRef.current = null;
    }

    if (pickedLatLng) {
      const marker = L.marker(pickedLatLng, {
        icon: L.divIcon({
          html: `<div style="width:24px;height:24px;background:#f59e0b;border:3px solid #fff;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>`,
          className: "",
          iconAnchor: [12, 12],
        }),
      }).addTo(map);
      pickMarkerRef.current = marker;
      map.setView(pickedLatLng, 16);
    }
  }, [pickedLatLng]);

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", height: "100%", minHeight: 300 }}
    />
  );
}
