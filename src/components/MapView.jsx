import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Circle, MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { shortMoney } from '../lib/format';

const has = (p) => Number.isFinite(p.lat) && Number.isFinite(p.lng) && p.lat !== 0;
function Fit({ points }) {
  const map = useMap();
  const key = points.map((p) => p.id).join();
  useEffect(() => { if (points.length) map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng])), { padding: [48, 48], maxZoom: 15 }); }, [key, map]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const o = new ResizeObserver(() => map.invalidateSize()); o.observe(map.getContainer()); return () => o.disconnect(); }, [map]);
  return null;
}

// De longe, os preços se sobrepõem: vira ponto. De perto, ou com o cartão em foco, mostra o preço.
function Pins({ points, activeId, onHover }) {
  const navigate = useNavigate();
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());
  useMapEvents({ zoomend: () => setZoom(map.getZoom()) });
  const far = zoom < 13 && points.length > 8;
  return points.map((p) => {
    const on = p.id === activeId;
    const icon = far && !on ? L.divIcon({ className: 'price-dot', iconSize: [15, 15] }) : L.divIcon({ className: `price-pin${on ? ' on' : ''}`, html: shortMoney(p.price), iconSize: null });
    return (
      <Marker key={p.id} position={[p.lat, p.lng]} title={`${p.title}, ${shortMoney(p.price)}`} alt={`${p.title}, ${shortMoney(p.price)}`} icon={icon} zIndexOffset={on ? 1000 : 0}
        eventHandlers={{ click: () => navigate(`/imovel/${p.id}`), mouseover: () => onHover?.(p.id), mouseout: () => onHover?.(null) }} />
    );
  });
}

export default function MapView({ properties, activeId, onHover, approximate }) {
  const points = useMemo(() => properties.filter(has), [properties]);
  const first = points[0];
  return (
    <MapContainer center={first ? [first.lat, first.lng] : [-20.33, -40.29]} zoom={approximate ? 15 : 12} scrollWheelZoom={!approximate} style={{ height: '100%', width: '100%' }}>
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
      {approximate && first ? <Circle center={[first.lat, first.lng]} radius={350} pathOptions={{ color: '#C93A63', weight: 2, fillOpacity: 0.15 }} /> : (
        <>
          <Fit points={points} />
          <Pins points={points} activeId={activeId} onHover={onHover} />
        </>
      )}
    </MapContainer>
  );
}
