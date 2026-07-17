import React, { useState, useEffect } from 'react';
import { useWebSocket } from '../context/WebSocketContext';
import GISCommandCenter from './GISCommandCenter';
import AdminDashboard from './AdminDashboard';
import './CommandCenter.css';

const CommandCenter = () => {
  const { notifications, disasterUpdates, rescueLocations } = useWebSocket();
  const [activeTab, setActiveTab] = useState('DASHBOARD');

  return (
    <div className="command-center-layout">
      <div className="cc-sidebar">
        <h2>EOC Command</h2>
        <button className={`cc-btn ${activeTab === 'DASHBOARD' ? 'active' : ''}`} onClick={() => setActiveTab('DASHBOARD')}>
          Live Dashboard
        </button>
        <button className={`cc-btn ${activeTab === 'GIS' ? 'active' : ''}`} onClick={() => setActiveTab('GIS')}>
          GIS Map & Heatmaps
        </button>
        <div className="cc-feed">
          <h3>Live SOS Feed</h3>
          {notifications.slice(0, 5).map((n, i) => (
            <div key={i} className="cc-notification">{n.message}</div>
          ))}
          {notifications.length === 0 && <p className="text-muted">No recent alerts</p>}
        </div>
      </div>
      <div className="cc-main">
        {activeTab === 'DASHBOARD' && <AdminDashboard />}
        {activeTab === 'GIS' && <GISCommandCenter />}
      </div>
    </div>
  );
};

export default CommandCenter;
