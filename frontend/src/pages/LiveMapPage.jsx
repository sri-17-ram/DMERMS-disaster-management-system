import React, { useEffect, useRef, useState, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { disasterService } from '../services/disasterService';
import { teamService } from '../services/teamService';
import { resourceService } from '../services/resourceService';
import axiosInstance from '../services/axiosInstance';
import { useAuth } from '../context/AuthContext';
import { useWebSocket } from '../context/WebSocketContext';
import { IconMap, IconBox, IconCompass, IconShield } from '../components/Icons';

// Fix default Leaflet icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const TYPE_CONFIG = {
  DISASTER: { color: '#E11D48', icon: '🌊', label: 'Disaster' },
  SHELTER: { color: '#059669', icon: '🏠', label: 'Shelter' },
  HOSPITAL: { color: '#D97706', icon: '🏥', label: 'Hospital' },
  VOLUNTEER: { color: '#38BDF8', icon: '👤', label: 'Field Agent' },
  TEAM: { color: '#8B5CF6', icon: '🚒', label: 'Rescue Team' },
  RESOURCE: { color: '#64748B', icon: '📦', label: 'Resource' },
  SOS: { color: '#EF4444', icon: '🚨', label: 'SOS Beacon' },
};

const makeIcon = (color, htmlContent, isSOS = false) => L.divIcon({
  className: isSOS ? 'pulse' : '',
  html: `<div style="width:32px;height:32px;border-radius:50%;background:${color};border:3px solid white;box-shadow:0 4px 12px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:16px;">${htmlContent}</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const clusterIcon = (count) => L.divIcon({
  className: '',
  html: `<div style="width:40px;height:40px;border-radius:50%;background:var(--bg-surface);border:3px solid var(--accent-blue);box-shadow:0 4px 12px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:700;color:var(--text-primary);backdrop-filter:blur(8px);">${count}</div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

const timeSince = (dateStr) => {
  if (!dateStr) return 'Unknown';
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60) return `${Math.round(diff)}s ago`;
  if (diff < 3600) return `${Math.round(diff / 60)}m ago`;
  return `${Math.round(diff / 3600)}h ago`;
};

// Custom Clusterer Component
const ClusterEngine = ({ markers }) => {
  const map = useMap();
  const [clusters, setClusters] = useState([]);

  const updateClusters = useCallback(() => {
    const thresholdPx = 60;
    const currentClusters = [];

    markers.forEach(m => {
      const point = map.latLngToContainerPoint([m.latitude, m.longitude]);
      let added = false;
      for (const c of currentClusters) {
        const cPoint = map.latLngToContainerPoint([c.lat, c.lng]);
        const dist = Math.sqrt(Math.pow(point.x - cPoint.x, 2) + Math.pow(point.y - cPoint.y, 2));
        if (dist < thresholdPx) {
          c.markers.push(m);
          added = true;
          break;
        }
      }
      if (!added) {
        currentClusters.push({ lat: m.latitude, lng: m.longitude, markers: [m] });
      }
    });
    setClusters(currentClusters);
  }, [map, markers]);

  useEffect(() => {
    updateClusters();
    map.on('zoomend moveend', updateClusters);
    return () => { map.off('zoomend moveend', updateClusters); };
  }, [updateClusters, map]);

  return clusters.map((c, i) => {
    if (c.markers.length === 1) {
      const m = c.markers[0];
      const cfg = TYPE_CONFIG[m.type];
      return (
        <Marker key={i} position={[m.latitude, m.longitude]} icon={makeIcon(cfg.color, cfg.icon, m.type === 'SOS')}>
          <Popup className="glass-popup">
            <div style={{ minWidth: 200, fontFamily: 'var(--font-body)', padding: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
                <span style={{ background: cfg.color, color: 'white', padding: '2px 8px', borderRadius: 12, fontSize: 10, fontWeight: 700, letterSpacing: 0.5 }}>{cfg.label}</span>
                <span style={{ fontSize: 10, color: 'var(--text-secondary)' }}>Updated: {timeSince(m.updatedAt || m.createdAt)}</span>
              </div>
              <h4 style={{ margin: '0 0 4px', fontSize: 16, color: 'var(--text-primary)', fontFamily: 'var(--font-ui)' }}>{m.name || m.title}</h4>
              <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--text-secondary)' }}>{m.description || 'No description provided.'}</p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
                {m.status && <div><strong style={{ color: 'var(--text-muted)' }}>Status:</strong><br />{m.status}</div>}
                {m.severity && <div><strong style={{ color: 'var(--text-muted)' }}>Severity:</strong><br /><span style={{ color: 'var(--severity-critical)', fontWeight: 600 }}>{m.severity}</span></div>}
                {m.capacity && <div><strong style={{ color: 'var(--text-muted)' }}>Capacity:</strong><br />{m.capacity}</div>}
                {m.assignedTeam && <div><strong style={{ color: 'var(--text-muted)' }}>Team:</strong><br />{m.assignedTeam}</div>}
              </div>
            </div>
          </Popup>
        </Marker>
      );
    }
    // Render Cluster
    return (
      <Marker key={i} position={[c.lat, c.lng]} icon={clusterIcon(c.markers.length)}>
        <Popup>
          <div style={{ fontFamily: 'var(--font-body)' }}>
            <strong>Cluster of {c.markers.length} items</strong><br />
            Zoom in to view individual markers.
          </div>
        </Popup>
      </Marker>
    );
  });
};

const MapController = ({ action }) => {
  const map = useMap();
  useEffect(() => {
    if (action === 'fullscreen') {
      const el = map.getContainer();
      if (el.requestFullscreen) el.requestFullscreen();
    } else if (action === 'locate') {
      map.locate().on('locationfound', (e) => map.flyTo(e.latlng, 12));
    }
  }, [action, map]);
  return null;
};

const LiveMapPage = () => {
  const { user } = useAuth();
  const { sosUpdates } = useWebSocket();
  const [markers, setMarkers] = useState([]);
  const [sosList, setSosList] = useState([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [filterSeverity, setFilterSeverity] = useState('ALL');
  const [weatherLayer, setWeatherLayer] = useState('NONE');
  const [mapAction, setMapAction] = useState(null);
  const stompRef = useRef(null);

  const fetchSos = async () => {
    try {
      const res = await axiosInstance.get('/sos');
      setSosList(res.data);
    } catch(e) {}
  };

  const fetchAllData = async () => {
    try {
      const [disasters, locations, teams, resources, infra] = await Promise.all([
        disasterService.getAll().catch(() => ({ data: [] })),
        axiosInstance.get('/location/all').catch(() => ({ data: [] })),
        teamService.getAll().catch(() => ({ data: [] })),
        resourceService.getAll().catch(() => ({ data: [] })),
        axiosInstance.get('/infrastructure').catch(() => ({ data: [] }))
      ]);

      const merged = [];

      (disasters.data || []).filter(d => d.latitude && d.longitude).forEach(d => {
        merged.push({ ...d, type: 'DISASTER', name: d.title });
      });

      (locations.data || []).filter(l => l.latitude && l.longitude).forEach(l => {
        merged.push({ ...l, type: 'VOLUNTEER', name: l.name || 'Field Agent', description: `Role: ${l.role}` });
      });

      (infra.data || []).forEach(i => {
        merged.push({ ...i }); // SHELTER, HOSPITAL
      });

      // Mock coordinates for Teams and Resources for demo mapping
      (teams.data || []).forEach((t, i) => {
        merged.push({ ...t, type: 'TEAM', latitude: 20.0 + (i * 0.5), longitude: 78.0 + (i * 0.5), description: `Members: ${t.memberCount}`, assignedTeam: t.name });
      });
      (resources.data || []).forEach((r, i) => {
        merged.push({ ...r, type: 'RESOURCE', latitude: 22.0 - (i * 0.5), longitude: 77.0 + (i * 0.5), description: `Quantity: ${r.quantity}`, capacity: r.quantity });
      });

      setMarkers(merged);
    } catch (e) { console.error("Map fetch error", e); }
  };

  useEffect(() => {
    fetchSos();
  }, [sosUpdates]);

  useEffect(() => {
    fetchAllData();

    const client = new Client({
      webSocketFactory: () => new SockJS((process.env.REACT_APP_WS_URL || '/ws') + '/notifications'),
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe('/topic/disasters', () => fetchAllData());
        client.subscribe('/topic/locations', () => fetchAllData());
      },
    });
    client.activate();
    stompRef.current = client;

    return () => client.deactivate();
  }, []);

  const triggerMapAction = (action) => {
    setMapAction(action);
    setTimeout(() => setMapAction(null), 100);
  };

  const filteredMarkers = markers.filter(m => {
    if (filterType !== 'ALL' && m.type !== filterType) return false;
    if (filterSeverity !== 'ALL' && m.severity !== filterSeverity && m.type === 'DISASTER') return false;
    if (search && !(m.name || m.title || '').toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const mergedMarkers = [...filteredMarkers, ...sosList.filter(s => s.status !== 'COMPLETED').map(s => ({
    ...s, type: 'SOS', name: s.emergencyType + ' - ' + s.name, description: 'Phone: ' + s.phone
  }))];

  return (
    <div style={{ position: 'relative', height: '100vh', width: '100%', overflow: 'hidden' }}>
      {/* Map Background */}
      <MapContainer center={[21.0, 78.0]} zoom={5} style={{ height: '100%', width: '100%', zIndex: 1 }} zoomControl={false}>
        <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
        
        {/* Weather Overlays (Ready for OpenWeatherMap integration) */}
        {weatherLayer !== 'NONE' && (
          <TileLayer 
            key={weatherLayer} 
            url={`https://tile.openweathermap.org/map/${weatherLayer}/{z}/{x}/{y}.png?appid=${process.env.REACT_APP_OPENWEATHER_API_KEY}`} 
            opacity={0.6}
            zIndex={2}
          />
        )}

        <ClusterEngine markers={mergedMarkers} />
        <MapController action={mapAction} />
      </MapContainer>

      {/* Glassmorphic Overlays */}
      <div style={{ position: 'absolute', top: 20, left: 20, zIndex: 10, display: 'flex', flexDirection: 'column', gap: 16, width: 340 }}>

        {/* Search & Filter Panel */}
        <div className="glass-card" style={{ padding: '20px', borderRadius: 'var(--radius-md)' }}>
          <h2 style={{ fontSize: 18, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <IconMap size={20} color="var(--accent-blue)" /> Interactive Map
          </h2>

          <input
            type="text" className="form-input" placeholder="Search locations..."
            value={search} onChange={e => setSearch(e.target.value)}
            style={{ marginBottom: 12, background: 'var(--bg-panel)' }}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <select className="form-select" value={filterType} onChange={e => setFilterType(e.target.value)} style={{ background: 'var(--bg-panel)' }}>
              <option value="ALL">All Layers</option>
              <option value="DISASTER">Disasters</option>
              <option value="SHELTER">Shelters</option>
              <option value="HOSPITAL">Hospitals</option>
              <option value="TEAM">Teams</option>
              <option value="RESOURCE">Resources</option>
              <option value="VOLUNTEER">Agents</option>
              <option value="SOS">SOS Beacons</option>
            </select>
            <select className="form-select" value={filterSeverity} onChange={e => setFilterSeverity(e.target.value)} style={{ background: 'var(--bg-panel)' }} disabled={filterType !== 'ALL' && filterType !== 'DISASTER'}>
              <option value="ALL">Any Severity</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
            </select>
          </div>
        </div>

        {/* Legend Panel */}
        <div className="glass-card" style={{ padding: '16px 20px', borderRadius: 'var(--radius-md)' }}>
          <h3 style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--text-secondary)', marginBottom: 12 }}>Map Legend</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {Object.entries(TYPE_CONFIG).map(([type, cfg]) => (
              <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-primary)' }}>
                <div style={{ width: 14, height: 14, borderRadius: '50%', background: cfg.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 8 }}>{cfg.icon}</div>
                {cfg.label}
              </div>
            ))}
          </div>
        </div>

        {/* SOS Management Panel (For Admins & Rescue Teams) */}
        {['SUPER_ADMIN', 'ADMIN', 'RESCUE_TEAM'].includes(user?.role) && sosList.filter(s => s.status !== 'COMPLETED').length > 0 && (
          <div className="glass-card animate-slide-up" style={{ padding: 0, borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
            <div style={{ background: 'var(--severity-critical)', color: 'white', padding: '12px 16px', fontWeight: 800, display: 'flex', gap: 8, alignItems: 'center' }}>
              <IconShield size={18} /> ACTIVE SOS SIGNALS ({sosList.filter(s => s.status !== 'COMPLETED').length})
            </div>
            <div style={{ maxHeight: 200, overflowY: 'auto' }}>
              {sosList.filter(s => s.status !== 'COMPLETED').map(sos => (
                <div key={sos.id} style={{ padding: 12, borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>{sos.emergencyType} - {sos.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>Est. Arrival: {sos.estimatedArrivalMinutes} min</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <span style={{ fontSize: 10, background: 'var(--bg-panel)', padding: '2px 8px', borderRadius: 4, fontWeight: 700 }}>{sos.status}</span>
                    <button 
                      className="btn btn-sm"
                      style={{ padding: '2px 8px', fontSize: 10, background: 'var(--accent-blue)', color: 'white', borderRadius: 4, border: 'none', cursor: 'pointer' }}
                      onClick={() => {
                        let nextStatus = 'ACCEPTED';
                        if (sos.status === 'ACCEPTED') nextStatus = 'ENROUTE';
                        else if (sos.status === 'ENROUTE') nextStatus = 'REACHED';
                        else if (sos.status === 'REACHED') nextStatus = 'COMPLETED';
                        
                        axiosInstance.put(`/sos/${sos.id}?status=${nextStatus}`);
                      }}
                    >
                      {sos.status === 'PENDING' ? 'Accept' : 'Update Status'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Map Controls (Right Side) */}
      <div style={{ position: 'absolute', top: 20, right: 20, zIndex: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {/* Weather Layer Switcher */}
        <div className="glass-card" style={{ padding: '8px', display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 8, background: 'rgba(15, 76, 129, 0.4)' }}>
          <div style={{ fontSize: 10, textAlign: 'center', color: 'white', fontWeight: 600, letterSpacing: 1, marginBottom: 4 }}>RADAR</div>
          {['NONE', 'precipitation_new', 'clouds_new', 'temp_new', 'wind_new'].map(layer => (
            <button 
              key={layer}
              className="btn-icon"
              style={{
                padding: '6px 10px', fontSize: 11, cursor: 'pointer', borderRadius: 4,
                background: weatherLayer === layer ? 'var(--accent-blue)' : 'transparent',
                color: weatherLayer === layer ? 'white' : 'var(--text-secondary)'
              }}
              onClick={() => setWeatherLayer(layer)}
            >
              {layer === 'NONE' ? 'Off' : layer.split('_')[0].toUpperCase()}
            </button>
          ))}
        </div>

        <button className="glass-card btn-icon" onClick={() => triggerMapAction('locate')} title="Find My Location" style={{ padding: 12, cursor: 'pointer', display: 'flex' }}>
          <IconCompass size={20} color="var(--text-primary)" />
        </button>
        <button className="glass-card btn-icon" onClick={() => triggerMapAction('fullscreen')} title="Fullscreen" style={{ padding: 12, cursor: 'pointer', display: 'flex' }}>
          <IconBox size={20} color="var(--text-primary)" />
        </button>
      </div>

    </div>
  );
};

export default LiveMapPage;
