import React, { useEffect, useState } from 'react';
import { dashboardService } from '../services/dashboardService';
import { disasterService } from '../services/disasterService';
import { teamService } from '../services/teamService';
import { resourceService } from '../services/resourceService';
import { useWebSocket } from '../context/WebSocketContext';
import LiveActivityFeed from '../components/LiveActivityFeed';
import WeatherPanel from '../components/WeatherPanel';
import { IconWave, IconShield, IconBox, IconBell, IconMap } from '../components/Icons';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const RescueCoordinatorDashboard = () => {
  const [stats, setStats] = useState(null);
  const [disasters, setDisasters] = useState([]);
  const [teams, setTeams] = useState([]);
  const [resources, setResources] = useState([]);
  const { disasterUpdates } = useWebSocket();

  useEffect(() => {
    if (disasterUpdates) {
      setDisasters(prev => {
        const idx = prev.findIndex(d => d.id === disasterUpdates.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = disasterUpdates;
          return next;
        }
        return [disasterUpdates, ...prev];
      });
    }
  }, [disasterUpdates]);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [st, d, t, r] = await Promise.all([
          dashboardService.getStats().catch(()=>({})),
          disasterService.getAll().catch(()=>({data:[]})),
          teamService.getAll().catch(()=>({data:[]})),
          resourceService.getAll().catch(()=>({data:[]}))
        ]);
        setStats(st);
        setDisasters(d.data || []);
        setTeams(t.data || []);
        setResources(r.data || []);
      } catch (err) {}
    };
    fetchAll();
    const interval = setInterval(fetchAll, 30000);
    return () => clearInterval(interval);
  }, []);

  const activeMissions = disasters.filter(d => d.status === 'ACTIVE').length;
  const pendingSos = 12; // Placeholder
  const availableTeams = teams.filter(t => t.status === 'AVAILABLE').length;
  const teamsOnMission = teams.length - availableTeams;

  const statCards = [
    { label: 'Active Missions', value: activeMissions, icon: <IconWave size={20}/>, color: 'var(--severity-critical)', bg: 'rgba(225, 29, 72, 0.1)' },
    { label: 'Pending SOS', value: pendingSos, icon: <IconBell size={20}/>, color: 'var(--severity-high)', bg: 'rgba(217, 119, 6, 0.1)' },
    { label: 'Available Teams', value: availableTeams, icon: <IconShield size={20}/>, color: '#10B981', bg: 'rgba(16, 185, 129, 0.1)' },
    { label: 'Teams On Mission', value: teamsOnMission, icon: <IconShield size={20}/>, color: 'var(--accent-blue)', bg: 'rgba(15, 76, 129, 0.1)' },
    { label: 'Resources Allocated', value: resources.length, icon: <IconBox size={20}/>, color: 'var(--text-primary)', bg: 'var(--bg-panel)' },
  ];

  return (
    <div className="page-content">
      <div className="hero-section animate-slide-up" style={{ padding: '24px 32px', marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, margin: '0 0 8px 0', color: 'white' }}>Rescue Operations Command</h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Manage active missions, team deployments, and SOS requests.</p>
      </div>

      <WeatherPanel />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
        {statCards.map((c, i) => (
          <div key={i} className="glass-card animate-slide-up" style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: c.bg, color: c.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {c.icon}
            </div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 800, fontFamily: 'var(--font-ui)', color: 'var(--text-primary)' }}>{c.value}</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4, fontWeight: 500 }}>{c.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, marginBottom: 24 }}>
        <div className="glass-card animate-slide-up" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ margin: 0, fontSize: 16 }}>📍 Operational Map</h3>
          </div>
          <div style={{ height: 400, width: '100%' }}>
            <MapContainer center={[20.5937, 78.9629]} zoom={4} style={{ height: '100%', width: '100%' }}>
              <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
              {disasters.slice(0, 15).map(d => (
                <Marker key={d.id} position={[d.latitude || 20, d.longitude || 78]}>
                  <Popup>{d.title}</Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <LiveActivityFeed />
          <div className="glass-card animate-slide-up" style={{ padding: 20, borderLeft: '4px solid #8B5CF6', background: 'var(--bg-panel)' }}>
            <h3 style={{ fontSize: 14, textTransform: 'uppercase', color: '#8B5CF6', margin: '0 0 12px 0' }}>AI Rescue Insights</h3>
            <p style={{ fontSize: 13, color: 'var(--text-primary)' }}>Suggested Route: Highway 4 is flooded. Reroute Alpha Team via State Road 9.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RescueCoordinatorDashboard;
