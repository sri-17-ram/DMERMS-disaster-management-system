import React, { useState, useEffect } from 'react';
import { useWebSocket } from '../context/WebSocketContext';
import { toast } from 'react-toastify';
import './NotificationCenterPage.css';

const NotificationCenterPage = () => {
  const { notifications, addNotification } = useWebSocket();
  const [filter, setFilter] = useState('ALL');
  
  // We simulate managing read state locally since we didn't build a backend Notification entity
  const [readIds, setReadIds] = useState(new Set());
  const [deletedIds, setDeletedIds] = useState(new Set());

  const handleMarkAsRead = (id) => {
    setReadIds(prev => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const handleDelete = (id) => {
    setDeletedIds(prev => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    toast.success('Notification removed');
  };

  const filtered = notifications.filter(n => {
    if (deletedIds.has(n.id)) return false;
    if (filter !== 'ALL' && n.category !== filter && n.severity !== filter) return false;
    return true;
  });

  return (
    <div className="notification-center-container">
      <h2>Notification Center</h2>
      
      <div className="notification-filters">
        <button className={`btn ${filter === 'ALL' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter('ALL')}>All</button>
        <button className={`btn ${filter === 'CRITICAL' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter('CRITICAL')}>Critical</button>
        <button className={`btn ${filter === 'SOS' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter('SOS')}>SOS</button>
        <button className={`btn ${filter === 'DISASTER' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setFilter('DISASTER')}>Disaster</button>
      </div>

      <div className="notification-list">
        {filtered.length === 0 ? (
          <p className="text-muted text-center mt-3">No notifications to display.</p>
        ) : (
          filtered.map(notif => (
            <div key={notif.id} className={`notification-item ${readIds.has(notif.id) ? 'read' : 'unread'}`}>
              <div className="notification-content">
                <h4>{typeof notif.title === 'object' ? JSON.stringify(notif.title) : notif.title} {notif.severity === 'CRITICAL' && '🔴'}</h4>
                <p>{typeof notif.msg === 'object' ? JSON.stringify(notif.msg) : notif.msg}</p>
                <small>{new Date(notif.time).toLocaleString()}</small>
              </div>
              <div className="notification-actions">
                {!readIds.has(notif.id) && (
                  <button className="btn btn-sm btn-outline" onClick={() => handleMarkAsRead(notif.id)}>Mark Read</button>
                )}
                <button className="btn btn-sm btn-ghost text-danger" onClick={() => handleDelete(notif.id)}>Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationCenterPage;
