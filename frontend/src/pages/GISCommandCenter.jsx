import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, LayersControl, LayerGroup } from 'react-leaflet';
import L from 'leaflet';
import api from '../services/axiosInstance';
import LiveRescueTracking from '../components/LiveRescueTracking';
import 'leaflet/dist/leaflet.css';
import './GISCommandCenter.css';

// Fix for default marker icons in Leaflet with Webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const createMarkerIcon = (color, isFlashing = false) => {
  return new L.DivIcon({
    className: `custom-marker ${isFlashing ? 'flashing-marker' : ''}`,
    html: `<div style="background-color: ${color}; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 5px rgba(0,0,0,0.5);"></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13]
  });
};

const getDisasterColor = (priority) => {
  switch (priority) {
    case 'LOW': return 'green';
    case 'MEDIUM': return 'yellow';
    case 'HIGH': return 'orange';
    case 'CRITICAL': return 'red';
    default: return 'gray';
  }
};

const GISCommandCenter = () => {
  const [disasters, setDisasters] = useState([]);
  const [resources, setResources] = useState([]);
  const [evacuationZones, setEvacuationZones] = useState([]);
  const [safeZones, setSafeZones] = useState([]);
  const [damageAssessments, setDamageAssessments] = useState([]);

  const fetchData = async () => {
    try {
      const [disastersRes, resourcesRes, evzRes, szRes, daRes] = await Promise.all([
        api.get('/map/disasters'),
        api.get('/map/resources'),
        api.get('/map/evacuation-zones'),
        api.get('/map/safe-zones'),
        api.get('/ai/damage-assessment')
      ]);

      setDisasters(disastersRes.data.data || []);
      setResources(resourcesRes.data.data || []);
      setEvacuationZones(evzRes.data.data || []);
      setSafeZones(szRes.data.data || []);
      setDamageAssessments(daRes.data || []);
    } catch (error) {
      console.error('Error fetching GIS data', error);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="gis-container">
      <MapContainer center={[20.5937, 78.9629]} zoom={5} style={{ height: '80vh', width: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        <LayersControl position="topright">
          {/* Disasters */}
          <LayersControl.Overlay checked name="Disasters">
            <LayerGroup>
              {disasters.filter(d => d.latitude && d.longitude).map(disaster => (
                <Marker 
                  key={`d-${disaster.id}`} 
                  position={[disaster.latitude, disaster.longitude]}
                  icon={createMarkerIcon(getDisasterColor(disaster.priority))}
                >
                  <Popup>
                    <strong>{disaster.title}</strong><br/>
                    Type: {disaster.disasterType}<br/>
                    Priority: {disaster.priority}<br/>
                    Status: {disaster.status}<br/>
                    District: {disaster.district}<br/>
                    Created Date: {disaster.createdAt ? new Date(disaster.createdAt).toLocaleDateString() : 'N/A'}
                  </Popup>
                </Marker>
              ))}
            </LayerGroup>
          </LayersControl.Overlay>

          {/* Resources */}
          <LayersControl.Overlay checked name="Resources">
            <LayerGroup>
              {resources.filter(r => r.latitude && r.longitude).map(resource => (
                <Marker 
                  key={`r-${resource.id}`} 
                  position={[resource.latitude, resource.longitude]}
                  icon={createMarkerIcon('blue')}
                >
                  <Popup>
                    <strong>{resource.resourceName}</strong><br/>
                    Availability: {resource.availability}
                  </Popup>
                </Marker>
              ))}
            </LayerGroup>
          </LayersControl.Overlay>

          {/* Safe Zones */}
          <LayersControl.Overlay checked name="Safe Zones">
            <LayerGroup>
              {safeZones.filter(s => s.latitude && s.longitude).map(zone => (
                <Marker 
                  key={`s-${zone.id}`} 
                  position={[zone.latitude, zone.longitude]}
                  icon={createMarkerIcon('green')}
                >
                  <Popup>
                    <strong>{zone.name}</strong><br/>
                    Capacity: {zone.capacity}<br/>
                    Available: {zone.availableCapacity}
                  </Popup>
                </Marker>
              ))}
            </LayerGroup>
          </LayersControl.Overlay>

          {/* Evacuation Zones */}
          <LayersControl.Overlay checked name="Evacuation Zones">
            <LayerGroup>
              {evacuationZones.filter(z => z.centerLatitude && z.centerLongitude).map(zone => (
                <Circle 
                  key={`ez-${zone.id}`}
                  center={[zone.centerLatitude, zone.centerLongitude]}
                  radius={zone.radiusKm * 1000} // Leaflet expects meters
                  pathOptions={{ color: 'red', fillColor: '#f03', fillOpacity: 0.2 }}
                />
              ))}
            </LayerGroup>
          </LayersControl.Overlay>

          {/* AI Damage Assessments */}
          <LayersControl.Overlay checked name="Damage Assessments">
            <LayerGroup>
              {damageAssessments.map(da => {
                if (da.disaster && da.disaster.latitude && da.disaster.longitude) {
                  const isCritical = da.damageLevel === 'CRITICAL';
                  return (
                    <Marker 
                      key={`da-${da.id}`} 
                      position={[da.disaster.latitude, da.disaster.longitude]} 
                      icon={createMarkerIcon(isCritical ? 'red' : 'purple', isCritical)}
                    >
                      <Popup>
                        <b>AI Damage Assessment</b><br/>
                        Level: {da.damageLevel}<br/>
                        {da.summary}
                      </Popup>
                    </Marker>
                  );
                }
                return null;
              })}
            </LayerGroup>
          </LayersControl.Overlay>

          <LiveRescueTracking />
        </LayersControl>

      </MapContainer>
    </div>
  );
};

export default GISCommandCenter;
