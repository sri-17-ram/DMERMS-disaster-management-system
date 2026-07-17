import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const WebSocketContext = createContext(null);

export const useWebSocket = () => useContext(WebSocketContext);

export const WebSocketProvider = ({ children }) => {
  const [status, setStatus] = useState('OFFLINE'); // OFFLINE, RECONNECTING, CONNECTED
  const [disasterUpdates, setDisasterUpdates] = useState(null);
  const [locationUpdates, setLocationUpdates] = useState(null);
  const [alertUpdates, setAlertUpdates] = useState(null);
  const [sosUpdates, setSosUpdates] = useState(null);
  const [rescueLocationUpdates, setRescueLocationUpdates] = useState(null);
  const [notifications, setNotifications] = useState([]);
  
  const clientRef = useRef(null);

  useEffect(() => {
    const connect = () => {
      setStatus('RECONNECTING');
      
      const client = new Client({
        webSocketFactory: () => new SockJS((process.env.REACT_APP_WS_URL || '/ws') + '/notifications'),
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,
      });

      client.onConnect = () => {
        setStatus('CONNECTED');
        
        client.subscribe('/topic/disasters', (msg) => {
          if (msg.body) {
            const data = JSON.parse(msg.body);
            setDisasterUpdates(data);
            addNotification({ id: Date.now(), category: 'DISASTER', title: 'Disaster Update', msg: data.title, severity: data.severity, time: new Date() });
          }
        });

        client.subscribe('/topic/locations', (msg) => {
          if (msg.body) setLocationUpdates(JSON.parse(msg.body));
        });

        client.subscribe('/topic/dashboard', (msg) => {
           if(msg.body) setAlertUpdates(JSON.parse(msg.body));
        });

        client.subscribe('/topic/sos', (msg) => {
           if(msg.body) {
             const data = JSON.parse(msg.body);
             setSosUpdates(data);
             addNotification({ id: Date.now(), category: 'SOS', title: '🚨 SOS ALERT', msg: `${data.emergencyType} at ${data.latitude.toFixed(2)}, ${data.longitude.toFixed(2)}`, severity: 'CRITICAL', time: new Date() });
           }
        });

        client.subscribe('/topic/rescue-locations', (msg) => {
           if (msg.body) {
             setRescueLocationUpdates(JSON.parse(msg.body));
           }
        });
      };

      client.onStompError = (frame) => {
        setStatus('OFFLINE');
      };

      client.onWebSocketClose = () => {
        setStatus('OFFLINE');
      };

      client.activate();
      clientRef.current = client;
    };

    connect();

    return () => {
      if (clientRef.current) clientRef.current.deactivate();
    };
  }, []);

  const addNotification = (notif) => {
    setNotifications(prev => [notif, ...prev].slice(0, 50));
  };

  return (
    <WebSocketContext.Provider value={{
      status, disasterUpdates, locationUpdates, alertUpdates, sosUpdates, rescueLocationUpdates, notifications, addNotification
    }}>
      {children}
    </WebSocketContext.Provider>
  );
};
