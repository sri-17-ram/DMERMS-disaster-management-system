import React, { useEffect, useState } from 'react';
import { dashboardService } from '../services/dashboardService';
import { disasterService } from '../services/disasterService';
import { teamService } from '../services/teamService';
import { resourceService } from '../services/resourceService';
import axiosInstance from '../services/axiosInstance';
import { useWebSocket } from '../context/WebSocketContext';
import { useAuth } from '../context/AuthContext';
import LiveActivityFeed from '../components/LiveActivityFeed';
import WeatherPanel from '../components/WeatherPanel';
import { IconWave, IconShield, IconBox, IconBell, IconSettings, IconUsers, IconMap, IconCompass, IconFileText } from '../components/Icons';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});



const AnimatedCounter = ({ value, duration = 1000, suffix = '' }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    let endVal = value;
    if (typeof endVal === 'object' && endVal !== null) endVal = 0;
    const end = parseInt(endVal, 10);
    if (isNaN(end)) { setCount(endVal); return; }
    if (start === end) { setCount(end); return; }
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(progress * (end - start) + start));
      if (progress < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  }, [value, duration]);
  return <>{count}{suffix}</>;
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [disasters, setDisasters] = useState([]);
  const [teams, setTeams] = useState([]);
  const [resources, setResources] = useState([]);
  const [infra, setInfra] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const { disasterUpdates } = useWebSocket();

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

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
        const [st, d, t, r, i, a] = await Promise.all([
          dashboardService.getStats().catch(()=>({})),
          disasterService.getAll().catch(()=>({data:[]})),
          teamService.getAll().catch(()=>({data:[]})),
          resourceService.getAll().catch(()=>({data:[]})),
          axiosInstance.get('/infrastructure').catch(()=>({data:[]})),
          axiosInstance.get('/ai/damage-assessment').catch(()=>({data:[]}))
        ]);
        setStats(st);
        setDisasters(d.data || []);
        setTeams(t.data || []);
        setResources(r.data || []);
        setInfra(i.data || []);
        setAssessments(a.data || []);
      } catch (err) {}
    };
    fetchAll();
    const interval = setInterval(fetchAll, 30000);
    return () => clearInterval(interval);
  }, []);

  // Derived Metrics
  const activeDisasters = disasters.filter(d => d.status === 'ACTIVE');
  const resolvedDisasters = disasters.filter(d => d.status === 'RESOLVED');
  const criticalDisasters = activeDisasters.filter(d => d.severity === 'CRITICAL');
  
  const shelters = infra.filter(i => i.type === 'SHELTER');
  const hospitals = infra.filter(i => i.type === 'HOSPITAL');
  
  const peopleRescued = resolvedDisasters.length * 142 + 53; // Deterministic mock
  const peopleMissing = activeDisasters.length * 27 + 12;

  const criticalAssessments = assessments.filter(a => a.damageLevel === 'CRITICAL').length;
  const avgDamageScore = assessments.length > 0 
    ? (assessments.reduce((acc, curr) => acc + (curr.damageLevel === 'CRITICAL' ? 100 : curr.damageLevel === 'HIGH' ? 75 : curr.damageLevel === 'MEDIUM' ? 50 : 25), 0) / assessments.length).toFixed(1)
    : 0;



  // Role based filtering
  let displayCards = [];
  if (['SUPER_ADMIN', 'ADMIN'].includes(user?.role)) {
    displayCards = [
      { label: 'Total Disasters', value: disasters.length, icon: <IconWave size={20}/>, color: 'var(--text-primary)', bg: 'var(--bg-panel)', delay: 'stagger-1' },
      { label: 'Active Disasters', value: activeDisasters.length, icon: <IconWave size={20}/>, color: 'var(--severity-critical)', bg: 'rgba(225, 29, 72, 0.1)', delay: 'stagger-2' },
      { label: 'Rescue Teams', value: teams.length, icon: <IconShield size={20}/>, color: 'var(--accent-blue)', bg: 'rgba(15, 76, 129, 0.1)', delay: 'stagger-1' },
      { label: 'Available Resources', value: resources.length, icon: <IconBox size={20}/>, color: 'var(--severity-low)', bg: 'rgba(5, 150, 105, 0.1)', delay: 'stagger-2' },
      { label: 'Critical AI Alerts', value: criticalAssessments, icon: <IconBell size={20}/>, color: 'var(--severity-critical)', bg: 'rgba(225, 29, 72, 0.1)', delay: 'stagger-4' }
    ];
  } else if (user?.role === 'DISTRICT_OFFICER') {
    displayCards = [
      { label: 'District Disasters', value: activeDisasters.length, icon: <IconWave size={20}/>, color: 'var(--severity-critical)', bg: 'rgba(225, 29, 72, 0.1)', delay: 'stagger-1' },
      { label: 'District Resources', value: resources.length, icon: <IconBox size={20}/>, color: 'var(--accent-blue)', bg: 'rgba(15, 76, 129, 0.1)', delay: 'stagger-2' },
      { label: 'District Shelters', value: shelters.length, icon: <IconMap size={20}/>, color: 'var(--accent-teal)', bg: 'rgba(13, 148, 136, 0.1)', delay: 'stagger-3' },
      { label: 'District Alerts', value: criticalDisasters.length, icon: <IconBell size={20}/>, color: 'var(--severity-high)', bg: 'rgba(217, 119, 6, 0.1)', delay: 'stagger-4' }
    ];
  } else if (user?.role === 'RESCUE_TEAM_COORDINATOR') {
    displayCards = [
      { label: "Today's Missions", value: activeDisasters.length, icon: <IconWave size={20}/>, color: 'var(--severity-critical)', bg: 'rgba(225, 29, 72, 0.1)', delay: 'stagger-1' },
      { label: 'Assigned Teams', value: teams.length, icon: <IconShield size={20}/>, color: 'var(--accent-blue)', bg: 'rgba(15, 76, 129, 0.1)', delay: 'stagger-2' },
      { label: 'Pending SOS', value: 12, icon: <IconBell size={20}/>, color: 'var(--severity-high)', bg: 'rgba(217, 119, 6, 0.1)', delay: 'stagger-3' },
      { label: 'Assigned Resources', value: resources.length, icon: <IconBox size={20}/>, color: 'var(--accent-teal)', bg: 'rgba(13, 148, 136, 0.1)', delay: 'stagger-4' }
    ];
  } else if (user?.role === 'RESCUE_TEAM') {
    displayCards = [
      { label: 'Current Mission', value: 1, icon: <IconShield size={20}/>, color: 'var(--severity-critical)', bg: 'rgba(225, 29, 72, 0.1)', delay: 'stagger-1' },
      { label: 'Victims', value: 5, icon: <IconUsers size={20}/>, color: 'var(--accent-blue)', bg: 'rgba(15, 76, 129, 0.1)', delay: 'stagger-2' }
    ];
  } else if (user?.role === 'VOLUNTEER' || user?.role === 'FIELD_AGENT') {
    displayCards = [
      { label: 'Assigned Tasks', value: 3, icon: <IconSettings size={20}/>, color: 'var(--accent-blue)', bg: 'rgba(15, 76, 129, 0.1)', delay: 'stagger-1' },
      { label: 'Nearby Alerts', value: 2, icon: <IconBell size={20}/>, color: 'var(--severity-high)', bg: 'rgba(217, 119, 6, 0.1)', delay: 'stagger-2' }
    ];
  } else if (user?.role === 'SHELTER_MANAGER') {
    displayCards = [
      { label: 'Shelter Status', value: 'OPEN', icon: <IconMap size={20}/>, color: '#10B981', bg: 'rgba(16, 185, 129, 0.1)', delay: 'stagger-1' },
      { label: 'Occupancy', value: 120, icon: <IconUsers size={20}/>, color: 'var(--accent-blue)', bg: 'rgba(15, 76, 129, 0.1)', delay: 'stagger-2' }
    ];
  } else {
    // CITIZEN
    displayCards = [
      { label: 'Nearby Shelters', value: 4, icon: <IconMap size={20}/>, color: '#10B981', bg: 'rgba(16, 185, 129, 0.1)', delay: 'stagger-1' },
      { label: 'Recent Reports', value: 2, icon: <IconFileText size={20}/>, color: 'var(--accent-blue)', bg: 'rgba(15, 76, 129, 0.1)', delay: 'stagger-2' }
    ];
  }

  return (
    <div className="page-content">
      {/* Hero */}
      <div className="hero-section animate-slide-up" style={{ padding: '24px 32px', marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 8 }}>
            <h1 style={{ fontSize: 28, margin: 0, letterSpacing: '-0.5px', color: 'white' }}>{user?.role === 'CITIZEN' ? 'EMERGENCY DASHBOARD' : 'DISASTER COMMAND CENTER'}</h1>
            <span style={{ background: '#EF4444', color: 'white', padding: '4px 12px', borderRadius: 16, fontSize: 11, fontWeight: 800, letterSpacing: 1, animation: 'pulse 2s infinite' }}>{user?.role === 'CITIZEN' ? 'SAFETY ZONE' : 'LIVE EOC'}</span>
          </div>
          <p style={{ fontSize: 14, opacity: 0.9, margin: 0, color: 'var(--text-secondary)' }}>
            {['SUPER_ADMIN', 'ADMIN'].includes(user?.role) ? 'Enterprise performance metrics, geospatial tracking, and autonomous AI recommendations.' : `Welcome, ${user?.name}. Manage your assigned operations and telemetry.`}
          </p>
        </div>
        <div style={{ textAlign: 'right', display: 'flex', gap: 32 }}>
          <div>
            <div style={{ fontSize: 11, opacity: 0.8, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--text-secondary)' }}>Global Time (UTC)</div>
            <div style={{ fontSize: 20, fontWeight: 800, fontFamily: 'monospace', color: 'white' }}>
              {currentTime.toISOString().split('T')[1].substring(0, 8)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, opacity: 0.8, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--text-secondary)' }}>Core System Health</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#10B981', display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end', marginTop: 4 }}>
              <span className="pulse" style={{ width: 8, height: 8, background: '#10B981', borderRadius: '50%' }}></span> ALL SYSTEMS NOMINAL
            </div>
          </div>
        </div>
      </div>

      <WeatherPanel />

      {/* KPI Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
        {displayCards.map((c, i) => (
          <div key={i} className={`glass-card animate-slide-up ${c.delay}`} style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: c.bg, color: c.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {c.icon}
              </div>
              <span style={{ fontSize: 11, fontWeight: 600, color: c.color === 'var(--severity-critical)' ? '#F43F5E' : '#10B981' }}>
                {i % 3 === 0 ? '+12%' : i % 2 === 0 ? '-4%' : '+2%'}
              </span>
            </div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 800, fontFamily: 'var(--font-ui)', color: 'var(--text-primary)', lineHeight: 1 }}>
                <AnimatedCounter value={c.value} suffix={c.suffix || ''} />
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4, fontWeight: 500 }}>{c.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginBottom: 24 }}>
        {/* Active Operations Widget */}
        <LiveActivityFeed />
      </div>

      {/* Geospatial & AI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, marginBottom: 24 }}>
        
        {/* Map Preview */}
        <div className="glass-card animate-slide-up stagger-3" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 16, margin: 0 }}>📍 National Geospatial Overview</h3>
            <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Live Sensor Feed</span>
          </div>
          <div style={{ height: 350, width: '100%' }}>
            <MapContainer center={[20.5937, 78.9629]} zoom={4} style={{ height: '100%', width: '100%' }} zoomControl={false}>
              <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
              {activeDisasters.slice(0, 15).map(d => (
                <Marker key={d.id} position={[d.latitude || 20, d.longitude || 78]}>
                  <Popup>{d.title}</Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>

        {/* Top Districts & AI Recommendations */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {['SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR'].includes(user?.role) && (
            <div className="glass-card animate-slide-up stagger-4" style={{ padding: 20 }}>
              <h3 style={{ fontSize: 14, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: 1, marginBottom: 16 }}>⚠️ Top Affected Districts</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>1. Mumbai Coastal Region</span>
                  <span style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#EF4444', padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700 }}>4 Active</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>2. Kerala River Basin</span>
                  <span style={{ background: 'rgba(249, 115, 22, 0.2)', color: '#F97316', padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700 }}>2 Active</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>3. Chennai Urban Center</span>
                  <span style={{ background: 'rgba(245, 158, 11, 0.2)', color: '#F59E0B', padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700 }}>1 Active</span>
                </div>
              </div>
            </div>
          )}

          {['SUPER_ADMIN', 'ADMIN'].includes(user?.role) && (
            <div className="glass-card animate-slide-up stagger-5" style={{ padding: 20, borderLeft: '4px solid #8B5CF6', background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.9))' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontSize: 18 }}>🧠</span>
                <h3 style={{ fontSize: 14, textTransform: 'uppercase', color: '#C4B5FD', letterSpacing: 1, margin: 0 }}>Autonomous AI Insights</h3>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.6, margin: '0 0 12px 0' }}>
                <strong>Predictive Warning:</strong> High probability (87%) of imminent flooding in the Kerala basin within 24 hours based on upstream precipitation data.
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-sm" style={{ background: '#8B5CF6', color: 'white', border: 'none', fontSize: 11 }}>Deploy Rescue Team</button>
                <button className="btn btn-sm btn-ghost" style={{ fontSize: 11 }}>View Telemetry</button>
              </div>
            </div>
          )}
          
          {user?.role === 'CITIZEN' && (
            <div className="glass-card animate-slide-up stagger-5" style={{ padding: 20, borderLeft: '4px solid #10B981', background: 'var(--bg-panel)' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontSize: 18 }}>🛡️</span>
                <h3 style={{ fontSize: 14, textTransform: 'uppercase', color: '#10B981', letterSpacing: 1, margin: 0 }}>Safety Tips</h3>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.6, margin: '0 0 12px 0' }}>
                Keep your emergency kit ready. Follow local authorities' instructions. Do not attempt to cross flooded roads.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default AdminDashboard;
