import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../services/axiosInstance';
import { useWebSocket } from '../context/WebSocketContext';
import Modal from '../components/Modal';
import './SOSDispatchPage.css';

const SOSDispatchPage = () => {
  const [sosList, setSosList] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [photoModal, setPhotoModal] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const { sosUpdates } = useWebSocket();

  const fetchData = async () => {
    try {
      const [sosRes, teamsRes] = await Promise.all([
        api.get('/sos'),
        api.get('/rescue-teams')
      ]);
      setSosList(sosRes.data.data || sosRes.data || []);
      setTeams(teamsRes.data.data || teamsRes.data || []);
    } catch (error) {
      toast.error('Failed to load dispatch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (sosUpdates) {
      // the backend sends the entire list of SOS on broadcast (per SOSService.java: messagingTemplate.convertAndSend("/topic/sos", sosRepository.findAll());)
      if (Array.isArray(sosUpdates)) {
         setSosList(sosUpdates);
      } else {
         fetchData(); // fallback
      }
    }
  }, [sosUpdates]);

  const handleAssignTeam = async (sosId, teamId) => {
    if (!teamId) return;
    try {
      await api.put(`/sos/${sosId}/assign?teamId=${teamId}`);
      toast.success('Team assigned successfully');
      // No need to fetch manually if websocket works, but can fallback
    } catch (error) {
      toast.error('Failed to assign team');
    }
  };

  const handleUpdateStatus = async (sosId, status) => {
    try {
      await api.put(`/sos/${sosId}/status?status=${status}`);
      toast.success('Status updated successfully');
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  // Sort: PENDING first, then by newest
  const sortedSosList = [...sosList].sort((a, b) => {
    if (a.status === 'PENDING' && b.status !== 'PENDING') return -1;
    if (a.status !== 'PENDING' && b.status === 'PENDING') return 1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return (
    <div className="sos-dispatch-container">
      <h2>SOS Dispatch Center</h2>
      
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="table-responsive">
          <table className="dispatch-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Citizen</th>
                <th>Phone</th>
                <th>Emergency Type</th>
                <th>Photo</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assign Team</th>
                <th>Update Status</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {sortedSosList.map(sos => (
                <tr key={sos.id} className={sos.status === 'PENDING' ? 'row-pending' : ''}>
                  <td>#{sos.id}</td>
                  <td>{sos.citizen?.name || 'Unknown'}</td>
                  <td>{sos.phoneNumber}</td>
                  <td>{sos.emergencyType}</td>
                  <td>
                    {sos.photoPath ? (
                      <img 
                        src={`http://localhost:8080/${sos.photoPath}`} 
                        alt="SOS" 
                        style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 4, cursor: 'pointer', border: '1px solid var(--border)' }} 
                        onClick={() => { setSelectedPhoto(`http://localhost:8080/${sos.photoPath}`); setPhotoModal(true); }}
                      />
                    ) : <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>No Photo Available</span>}
                  </td>
                  <td><span className={`priority-${sos.priority?.toLowerCase()}`}>{sos.priority}</span></td>
                  <td><span className={`status-badge status-${sos.status?.toLowerCase()}`}>{sos.status}</span></td>
                  <td>
                    <select 
                      defaultValue={sos.assignedRescueTeam?.id || ''}
                      onChange={(e) => handleAssignTeam(sos.id, e.target.value)}
                      disabled={sos.status === 'RESOLVED' || sos.status === 'CANCELLED'}
                    >
                      <option value="" disabled>Select Team...</option>
                      {teams.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select 
                      value={sos.status}
                      onChange={(e) => handleUpdateStatus(sos.id, e.target.value)}
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="ASSIGNED">ASSIGNED</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="RESOLVED">RESOLVED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>
                  <td>{new Date(sos.createdAt).toLocaleTimeString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {sortedSosList.length === 0 && <p className="text-muted text-center mt-3">No active SOS requests.</p>}
        </div>
      )}

      <Modal open={photoModal} onClose={() => setPhotoModal(false)} title="📷 SOS Photo Evidence">
        {selectedPhoto && <img src={selectedPhoto} alt="SOS Large" style={{ width: '100%', borderRadius: 8, maxHeight: '70vh', objectFit: 'contain' }} />}
      </Modal>
    </div>
  );
};

export default SOSDispatchPage;
