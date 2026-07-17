import React from 'react';
import { useWebSocket } from '../context/WebSocketContext';
import { IconWave, IconShield, IconBell, IconMap } from './Icons';

const LiveActivityFeed = () => {
  const { notifications } = useWebSocket();

  const getIcon = (cat) => {
    switch(cat) {
      case 'DISASTER': return <IconWave size={16} color="var(--severity-critical)" />;
      case 'TEAM': return <IconShield size={16} color="var(--accent-blue)" />;
      case 'LOCATION': return <IconMap size={16} color="var(--severity-low)" />;
      default: return <IconBell size={16} color="var(--accent-teal)" />;
    }
  };

  return (
    <div className="glass-card animate-slide-up stagger-4" style={{ padding: 0, display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', background: 'var(--bg-panel)' }}>
        <h3 style={{ fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}><IconBell size={16}/> Live Activity Feed</h3>
      </div>
      <div style={{ padding: 20, flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {notifications.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, padding: '40px 0' }}>No recent activity</div>
        ) : (
          notifications.map((n, i) => (
            <div key={n.id} style={{ display: 'flex', gap: 16, position: 'relative' }}>
              {i !== notifications.length - 1 && <div style={{ position: 'absolute', left: 15, top: 32, bottom: -16, width: 2, background: 'var(--border)' }}></div>}
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--bg-panel)', border: '2px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2 }}>
                {getIcon(n.category)}
              </div>
              <div style={{ flex: 1, paddingBottom: 16 }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>{new Date(n.time).toLocaleTimeString()}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginTop: 2 }}>{typeof n.title === 'object' ? JSON.stringify(n.title) : n.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{typeof n.msg === 'object' ? JSON.stringify(n.msg) : n.msg}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
export default LiveActivityFeed;
