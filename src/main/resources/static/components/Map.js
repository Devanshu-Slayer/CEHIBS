import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

/* ── Custom marker icons ──────────────────────────────────────── */
const createIcon = (color, label, pulse = false) => {
  const pulseHtml = pulse
    ? `<div style="position:absolute;inset:-6px;border-radius:50%;border:2px solid ${color};opacity:0.5;animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></div>`
    : '';
  return L.divIcon({
    className: '',
    iconAnchor: [20, 40],
    popupAnchor: [0, -44],
    html: `
      <style>@keyframes ping{75%,100%{transform:scale(2);opacity:0}}</style>
      <div style="position:relative;width:40px;height:44px;display:flex;flex-direction:column;align-items:center;">
        ${pulseHtml}
        <div style="
          width:36px;height:36px;border-radius:50% 50% 50% 0%;
          background:${color};
          transform:rotate(-45deg);
          display:flex;align-items:center;justify-content:center;
          box-shadow:0 4px 14px ${color}66;
          border:2px solid rgba(255,255,255,0.2);
        ">
          <span style="transform:rotate(45deg);font-size:16px;">${label}</span>
        </div>
        <div style="width:2px;height:8px;background:${color};margin-top:-2px;border-radius:0 0 2px 2px;opacity:0.8;"></div>
      </div>`,
  });
};

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export const icons = {
  user:      () => createIcon('#1976d2', '👤', true),
  ambulance: () => createIcon('#e53935', '🚑', true),
  hospital:  () => createIcon('#00c853', '🏥', false),
  driver:    () => createIcon('#ff6f00', '🚗', false),
};

/* ── Fly-to controller component ──────────────────────────────── */
const FlyController = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, zoom || map.getZoom(), { duration: 1.2 });
    }
  }, [center, zoom, map]);
  return null;
};

/* ── Main Map component ───────────────────────────────────────── */
const Map = ({
  center = [19.076, 72.877],
  zoom = 13,
  userLocation,
  ambulanceLocation,
  hospitalLocation,
  route,
  hospitals = [],
  flyTo,
  height = '400px',
  className = '',
}) => {
  return (
    <div className={`map-wrapper ${className}`} style={{ height }}>
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="© OpenStreetMap"
        />

        {flyTo && <FlyController center={flyTo.center} zoom={flyTo.zoom} />}

        {/* User marker */}
        {userLocation && (
          <Marker position={[userLocation.lat, userLocation.lng]} icon={icons.user()}>
            <Popup>
              <div style={{ background: '#0d1220', color: '#f0f4f8', borderRadius: 8, padding: '6px 10px', fontSize: 13 }}>
                <strong style={{ color: '#42a5f5' }}>📍 Your Location</strong>
                <p style={{ margin: '4px 0 0', color: '#8892a4', fontSize: 12 }}>
                  {userLocation.lat.toFixed(5)}, {userLocation.lng.toFixed(5)}
                </p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Ambulance marker */}
        {ambulanceLocation && (
          <Marker position={[ambulanceLocation.lat, ambulanceLocation.lng]} icon={icons.ambulance()}>
            <Popup>
              <div style={{ background: '#0d1220', color: '#f0f4f8', borderRadius: 8, padding: '6px 10px', fontSize: 13 }}>
                <strong style={{ color: '#e53935' }}>🚑 Ambulance</strong>
                <p style={{ margin: '4px 0 0', color: '#8892a4', fontSize: 12 }}>En route to you</p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Hospital marker */}
        {hospitalLocation && (
          <Marker position={[hospitalLocation.lat, hospitalLocation.lng]} icon={icons.hospital()}>
            <Popup>
              <div style={{ background: '#0d1220', color: '#f0f4f8', borderRadius: 8, padding: '6px 10px', fontSize: 13 }}>
                <strong style={{ color: '#00c853' }}>🏥 {hospitalLocation.name || 'Hospital'}</strong>
                <p style={{ margin: '4px 0 0', color: '#8892a4', fontSize: 12 }}>Destination hospital</p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Multiple hospitals */}
        {hospitals.map((h) => (
          <Marker key={h.id} position={[h.lat, h.lng]} icon={icons.hospital()}>
            <Popup>
              <div style={{ background: '#0d1220', color: '#f0f4f8', borderRadius: 8, padding: '8px 12px', minWidth: 160 }}>
                <strong style={{ color: '#00c853', display: 'block', marginBottom: 6 }}>{h.name}</strong>
                <div style={{ fontSize: 12, color: '#8892a4', lineHeight: 1.8 }}>
                  <span>🛏 Beds: <b style={{ color: h.beds > 5 ? '#00e676' : '#ffab40' }}>{h.beds}</b></span><br/>
                  <span>🏥 ICU: <b style={{ color: h.icu > 2 ? '#00e676' : '#e53935' }}>{h.icu}</b></span><br/>
                  <span>💨 O₂: <b style={{ color: h.oxygen > 70 ? '#00e676' : '#ffab40' }}>{h.oxygen}%</b></span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Route polyline */}
        {route && route.length > 1 && (
          <Polyline
            positions={route}
            pathOptions={{
              color: '#e53935',
              weight: 4,
              opacity: 0.85,
              dashArray: '8, 4',
            }}
          />
        )}
      </MapContainer>
    </div>
  );
};

export default Map;
