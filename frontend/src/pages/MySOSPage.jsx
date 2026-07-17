import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../services/axiosInstance';
import './MySOSPage.css';

const MySOSPage = () => {
  const [sosList, setSosList] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMySOS = async () => {
    try {
      const response = await api.get('/sos/my');
      setSosList(response.data.data || []);
    } catch (error) {
      toast.error('Failed to load SOS history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMySOS();
  }, []);

  return (
    <div className="my-sos-container">
      <h2>My SOS History</h2>
      {loading ? (
        <p>Loading...</p>
      ) : sosList.length === 0 ? (
        <p className="text-muted">No SOS requests found.</p>
      ) : (
        <div className="sos-cards">
          {sosList.map(sos => (
            <div key={sos.id} className="sos-card">
              <div className="sos-card-header">
                <h3>Incident #{sos.id}</h3>
                <span className={`status-badge status-${sos.status.toLowerCase()}`}>
                  {sos.status}
                </span>
              </div>
              <div className="sos-card-body">
                <p><strong>Emergency Type:</strong> {sos.emergencyType}</p>
                <p><strong>Priority:</strong> <span className={`priority-${sos.priority.toLowerCase()}`}>{sos.priority}</span></p>
                <p><strong>Assigned Team:</strong> {sos.assignedRescueTeam ? sos.assignedRescueTeam.name : 'Unassigned'}</p>
                <p><strong>Created:</strong> {new Date(sos.createdAt).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MySOSPage;
