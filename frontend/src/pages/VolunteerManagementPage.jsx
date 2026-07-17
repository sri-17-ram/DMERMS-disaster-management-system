import React, { useState, useEffect } from 'react';
import axiosInstance from '../services/axiosInstance';
import { toast } from 'react-toastify';

const VolunteerManagementPage = () => {
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchVolunteers = async () => {
    try {
      const res = await axiosInstance.get('/volunteers');
      setVolunteers(res.data);
    } catch (e) {
      toast.error('Failed to load volunteers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVolunteers();
  }, []);

  const toggleVerification = async (id, currentStatus) => {
    try {
      await axiosInstance.put(`/volunteers/${id}/verify?isVerified=${!currentStatus}`);
      toast.success('Verification status updated');
      fetchVolunteers();
    } catch(e) {}
  };

  const toggleTraining = async (id, currentStatus) => {
    try {
      await axiosInstance.put(`/volunteers/${id}/verify?isTrained=${!currentStatus}`);
      toast.success('Training status updated');
      fetchVolunteers();
    } catch(e) {}
  };

  const filtered = volunteers.filter(v => 
    v.user?.name?.toLowerCase().includes(search.toLowerCase()) || 
    v.skills?.toLowerCase().includes(search.toLowerCase()) || 
    v.bloodGroup?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-content fade-in">
      <div className="page-header animate-slide-up">
        <div>
          <h1 style={{ fontSize: 28, marginBottom: 8 }}>👥 Volunteer Logistics</h1>
          <p style={{ opacity: 0.8 }}>Verify credentials, track training, and monitor deployment readiness.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        <div className="glass-card animate-slide-up stagger-1" style={{ padding: 16 }}>
          <div style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Total Registered</div>
          <div style={{ fontSize: 24, fontWeight: 800 }}>{volunteers.length}</div>
        </div>
        <div className="glass-card animate-slide-up stagger-1" style={{ padding: 16 }}>
          <div style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Fully Verified</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#10B981' }}>{volunteers.filter(v => v.isVerified).length}</div>
        </div>
        <div className="glass-card animate-slide-up stagger-1" style={{ padding: 16 }}>
          <div style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Active Duty Ready</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--accent-blue)' }}>{volunteers.filter(v => v.isAvailable).length}</div>
        </div>
        <div className="glass-card animate-slide-up stagger-1" style={{ padding: 16 }}>
          <div style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Currently Deployed</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#F59E0B' }}>{volunteers.filter(v => v.assignedDisasterId).length}</div>
        </div>
      </div>

      <div className="glass-card animate-slide-up stagger-2" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: 16, borderBottom: '1px solid var(--border)', display: 'flex', gap: 16 }}>
          <input 
            type="text" className="form-input" placeholder="Search by name, skills, or blood group..." 
            value={search} onChange={e => setSearch(e.target.value)} style={{ flex: 1 }}
          />
        </div>
        
        {loading ? <div style={{ padding: 40, textAlign: 'center' }}>Loading Fleet Data...</div> : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Volunteer</th>
                <th>Medical Data</th>
                <th>Skills & Certs</th>
                <th>Status</th>
                <th>Admin Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(v => (
                <tr key={v.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{v.user?.name || `ID: ${v.id}`}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{v.user?.email || ''}</div>
                  </td>
                  <td>
                    <span style={{ color: '#EF4444', fontWeight: 800 }}>{v.bloodGroup || 'N/A'}</span>
                  </td>
                  <td>
                    <div style={{ fontSize: 12 }}>{v.skills || 'None listed'}</div>
                    {v.certificateUrl && <a href={v.certificateUrl} target="_blank" rel="noreferrer" style={{ fontSize: 10, color: 'var(--accent-blue)' }}>View Cert</a>}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {v.isAvailable ? <span style={{ padding: '2px 8px', borderRadius: 12, background: 'rgba(15, 76, 129, 0.1)', color: 'var(--accent-blue)', fontSize: 10, fontWeight: 700 }}>ON DUTY</span> : <span style={{ padding: '2px 8px', borderRadius: 12, background: 'var(--bg-panel)', color: 'var(--text-muted)', fontSize: 10, fontWeight: 700 }}>OFF DUTY</span>}
                      {v.isVerified ? <span style={{ padding: '2px 8px', borderRadius: 12, background: 'rgba(16, 185, 129, 0.1)', color: '#10B981', fontSize: 10, fontWeight: 700 }}>VERIFIED</span> : <span style={{ padding: '2px 8px', borderRadius: 12, background: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', fontSize: 10, fontWeight: 700 }}>PENDING</span>}
                      {v.isTrained && <span style={{ padding: '2px 8px', borderRadius: 12, background: 'rgba(245, 158, 11, 0.1)', color: '#F59E0B', fontSize: 10, fontWeight: 700 }}>TRAINED</span>}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className={`btn btn-sm ${v.isVerified ? 'btn-secondary' : 'btn-primary'}`} onClick={() => toggleVerification(v.id, v.isVerified)}>
                        {v.isVerified ? 'Revoke Verification' : 'Verify Agent'}
                      </button>
                      <button className={`btn btn-sm ${v.isTrained ? 'btn-secondary' : 'btn-ghost'}`} onClick={() => toggleTraining(v.id, v.isTrained)}>
                        {v.isTrained ? 'Mark Untrained' : 'Mark Trained'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default VolunteerManagementPage;
