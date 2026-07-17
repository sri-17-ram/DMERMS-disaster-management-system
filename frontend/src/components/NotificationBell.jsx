import React, { useState, useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { toast } from 'react-toastify';

const NotificationBell = () => {
    const [notifications, setNotifications] = useState([]);
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const client = new Client({
            webSocketFactory: () => new SockJS((process.env.REACT_APP_WS_URL || '/ws') + '/notifications'),
            reconnectDelay: 5000,
            onConnect: () => {
                client.subscribe('/topic/alerts', (message) => {
                    if (message.body) {
                        const data = JSON.parse(message.body);
                        const alert = data.alert;
                        if (alert) {
                            setNotifications(prev => [alert, ...prev]);
                            toast.error(`⚠️ NEW ALERT: ${alert.message}`, {
                                autoClose: 10000,
                                position: 'top-center'
                            });
                        }
                    }
                });
            }
        });
        
        client.activate();

        return () => client.deactivate();
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const unreadCount = notifications.length;

    return (
        <div style={{ position: 'relative' }} ref={dropdownRef}>
            <button
                id="notification-bell-btn"
                className="btn btn-ghost btn-icon"
                title="Notifications"
                style={{ padding: '4px 8px', fontSize: 16, position: 'relative' }}
                onClick={() => setShowDropdown(!showDropdown)}
            >
                🔔
                {unreadCount > 0 && (
                    <span style={{
                        position: 'absolute', top: -2, right: -2,
                        background: 'var(--severity-critical)', color: 'white',
                        fontSize: 10, padding: '2px 5px', borderRadius: 10,
                        fontWeight: 'bold', border: '2px solid var(--bg-surface)'
                    }}>
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                )}
            </button>

            {showDropdown && (
                <div style={{
                    position: 'absolute', top: 40, right: 0,
                    width: 320, background: 'var(--bg-panel)',
                    border: '1px solid var(--border)', borderRadius: 'var(--radius-md)',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)', zIndex: 1000,
                    maxHeight: 400, display: 'flex', flexDirection: 'column'
                }}>
                    <div style={{ 
                        padding: '12px 16px', borderBottom: '1px solid var(--border)', 
                        fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center' 
                    }}>
                        <span>Notifications</span>
                        {unreadCount > 0 && (
                            <button className="btn btn-ghost" style={{ fontSize: 11, padding: '2px 6px' }} onClick={() => setNotifications([])}>
                                Clear
                            </button>
                        )}
                    </div>
                    <div style={{ overflowY: 'auto', flex: 1 }}>
                        {notifications.length === 0 ? (
                            <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                                No new notifications
                            </div>
                        ) : (
                            notifications.map((n, idx) => (
                                <div key={idx} style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
                                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--severity-high)' }}>Broadcast Alert</div>
                                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{n.message}</div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationBell;
