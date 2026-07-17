import React, { useEffect, useState } from 'react';
import { Marker, Popup, LayersControl, LayerGroup } from 'react-leaflet';
import L from 'leaflet';
import { useWebSocket } from '../context/WebSocketContext';
import api from '../services/axiosInstance';

// Icon for Rescue Teams
const createVehicleIcon = (heading) => {
  return L.divIcon({
    className: 'rescue-vehicle-icon',
    html: `<div style="
      background-color: #007aff; 
      width: 20px; 
      height: 30px; 
      border-radius: 4px; 
      border: 2px solid white; 
      box-shadow: 0 0 6px rgba(0,0,0,0.5);
      position: relative;
      transform: rotate(${heading || 0}deg);
      transform-origin: center center;
    ">
      <div style="position: absolute; top: -5px; left: 50%; transform: translateX(-50%); width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-bottom: 8px solid white;"></div>
    </div>`,
    iconSize: [20, 30],
    iconAnchor: [10, 15]
  });
};

const LiveRescueTracking = () => {
  const [rescueTeams, setRescueTeams] = useState([]);
  const { rescueLocationUpdates } = useWebSocket();

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const res = await api.get('/rescue/live');
        setRescueTeams(res.data || []);
      } catch (err) {
        console.error('Failed to load rescue teams');
      }
    };
    fetchTeams();
  }, []);

  useEffect(() => {
    if (rescueLocationUpdates) {
      if (Array.isArray(rescueLocationUpdates)) {
        setRescueTeams(rescueLocationUpdates);
      }
    }
  }, [rescueLocationUpdates]);

  return (
    <LayersControl.Overlay checked name="Show Rescue Teams">
      <LayerGroup>
        {rescueTeams.map(team => (
          <Marker 
            key={`rt-${team.id}`} 
            position={[team.latitude, team.longitude]}
            icon={createVehicleIcon(team.heading)}
          >
            <Popup>
              <strong>{team.rescueTeam?.name || 'Rescue Team'}</strong><br/>
              Status: {team.status}<br/>
              Speed: {team.speed || 0} km/h<br/>
              Battery: {team.batteryLevel || 100}%<br/>
              Last Updated: {new Date(team.lastUpdated).toLocaleTimeString()}
            </Popup>
          </Marker>
        ))}
      </LayerGroup>
    </LayersControl.Overlay>
  );
};

export default LiveRescueTracking;
