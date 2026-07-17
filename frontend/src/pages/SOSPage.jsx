import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/axiosInstance';
import { useNetwork } from '../context/NetworkContext';
import { addPendingSOS } from '../services/db';
import './SOSPage.css';

const EMERGENCY_TYPES = [
  'Medical Emergency', 'Fire', 'Flood', 'Earthquake',
  'Landslide', 'Road Accident', 'Building Collapse', 'Other'
];

const SOSPage = () => {
  const navigate = useNavigate();
  const { isOnline } = useNetwork();
  const [formData, setFormData] = useState({
    emergencyType: 'Medical Emergency',
    description: '',
    latitude: '',
    longitude: ''
  });
  const [loading, setLoading] = useState(false);
  const [gpsDenied, setGpsDenied] = useState(false);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          }));
        },
        (error) => {
          setGpsDenied(true);
          toast.warn('GPS access denied or unavailable. Please enter location manually.');
        }
      );
    } else {
      setGpsDenied(true);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSendSOS = async (e) => {
    e.preventDefault();
    if (!formData.latitude || !formData.longitude) {
      toast.error('Location is required to send SOS!');
      return;
    }
    
    setLoading(true);
    try {
      const payload = {
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        emergencyType: formData.emergencyType,
        description: formData.description,
        priority: 'CRITICAL',
        status: 'PENDING'
      };

      if (!isOnline) {
        await addPendingSOS({ data: payload });
        if ('serviceWorker' in navigator && 'SyncManager' in window) {
          navigator.serviceWorker.ready.then(sw => sw.sync.register('sync-sos'));
        }
        toast.info('You are offline. SOS has been saved and will be sent automatically when connection is restored.');
        navigate('/my-sos');
        return;
      }

      await api.post('/sos', payload);
      toast.success('SOS Alert Sent Successfully!');
      navigate('/my-sos');
    } catch (error) {
      toast.error('Failed to send SOS. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sos-container">
      <h2>Emergency SOS</h2>
      <p className="text-muted">Instantly notify rescue teams of your emergency.</p>
      
      <form onSubmit={handleSendSOS} className="sos-form">
        <div className="form-group">
          <label>Emergency Type</label>
          <select name="emergencyType" value={formData.emergencyType} onChange={handleChange} required>
            {EMERGENCY_TYPES.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea 
            name="description" 
            value={formData.description} 
            onChange={handleChange} 
            placeholder="Describe your emergency..."
            rows={4}
          />
        </div>

        {gpsDenied && (
          <div className="location-inputs">
            <div className="form-group">
              <label>Latitude</label>
              <input 
                type="number" 
                step="any"
                name="latitude" 
                value={formData.latitude} 
                onChange={handleChange} 
                required 
              />
            </div>
            <div className="form-group">
              <label>Longitude</label>
              <input 
                type="number" 
                step="any"
                name="longitude" 
                value={formData.longitude} 
                onChange={handleChange} 
                required 
              />
            </div>
          </div>
        )}

        <button type="submit" className="sos-button" disabled={loading}>
          {loading ? 'SENDING...' : 'SEND SOS'}
        </button>
      </form>
    </div>
  );
};

export default SOSPage;
