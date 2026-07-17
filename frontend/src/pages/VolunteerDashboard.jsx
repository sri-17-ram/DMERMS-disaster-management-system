import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axiosInstance from '../services/axiosInstance';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const VolunteerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ skills: '', bloodGroup: '', certificateUrl: '', isAvailable: true });
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    fetchProfile();
    fetchLeaderboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchProfile = async () => {
    try {
      const res = await axiosInstance.get(`/volunteers/profile/${user.userId}`);
      setProfile(res.data);
      setForm({
        skills: res.data.skills || '',
        bloodGroup: res.data.bloodGroup || '',
        certificateUrl: res.data.certificateUrl || '',
        isAvailable: res.data.isAvailable
      });
    } catch (e) {
      toast.error('Failed to load volunteer profile.');
    } finally {
      setLoading(false);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const res = await axiosInstance.get('/volunteers');
      const sorted = res.data.sort((a, b) => b.points - a.points).slice(0, 5);
      setLeaderboard(sorted);
    } catch (e) {}
  };

  const saveProfile = async () => {
    try {
      await axiosInstance.put(`/volunteers/profile/${user.userId}`, form);
      toast.success('Volunteer profile updated');
      setEditMode(false);
      fetchProfile();
    } catch (e) {
      toast.error('Failed to update profile');
    }
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading Volunteer Data...</div>;

  return (
    <div className="page-content fade-in">
      <div className="page-header animate-slide-up">
        <div>
          <h1 style={{ fontSize: 28, marginBottom: 8 }}>🤝 Volunteer Command</h1>
          <p style={{ opacity: 0.8 }}>Manage your readiness, field assignments, and training.</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/map')}>📍 Open Live Map</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Status Banner */}
          <div className="glass-card animate-slide-up stagger-1" style={{ padding: 24, display: 'flex', gap: 20, alignItems: 'center' }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: profile?.isVerified ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
              color: profile?.isVerified ? '#10B981' : '#EF4444', fontSize: 32
            }}>
              {profile?.isVerified ? '🛡️' : '⏳'}
            </div>
            <div style={{ flex: 1 }}>
              <h2 style={{ fontSize: 20, marginBottom: 8 }}>{user?.name}</h2>
              <div style={{ display: 'flex', gap: 12 }}>
                <span style={{ fontSize: 12, padding: '4px 10px', background: 'var(--bg-panel)', borderRadius: 16 }}>
                  Verified: <strong style={{ color: profile?.isVerified ? '#10B981' : '#EF4444' }}>{profile?.isVerified ? 'YES' : 'PENDING'}</strong>
                </span>
                <span style={{ fontSize: 12, padding: '4px 10px', background: 'var(--bg-panel)', borderRadius: 16 }}>
                  Trained: <strong style={{ color: profile?.isTrained ? '#10B981' : '#F59E0B' }}>{profile?.isTrained ? 'YES' : 'IN PROGRESS'}</strong>
                </span>
                <span style={{ fontSize: 12, padding: '4px 10px', background: 'var(--bg-panel)', borderRadius: 16 }}>
                  Status: <strong style={{ color: 'var(--accent-blue)' }}>{profile?.trainingStatus || 'Awaiting Review'}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Profile Editor */}
          <div className="glass-card animate-slide-up stagger-2" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 18 }}>Field Data</h3>
              {!editMode ? (
                <button className="btn btn-ghost btn-sm" onClick={() => setEditMode(true)}>✏️ Edit Profile</button>
              ) : (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => { setEditMode(false); setForm({...profile}); }}>Cancel</button>
                  <button className="btn btn-primary btn-sm" onClick={saveProfile}>Save</button>
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label className="form-label">Blood Group</label>
                {editMode ? <input className="form-input" value={form.bloodGroup} onChange={e => setForm({...form, bloodGroup: e.target.value})} placeholder="O+, A-, etc." />
                          : <div style={{ fontSize: 16, fontWeight: 600 }}>{profile?.bloodGroup || 'Not set'}</div>}
              </div>
              <div>
                <label className="form-label">Skills (Comma separated)</label>
                {editMode ? <input className="form-input" value={form.skills} onChange={e => setForm({...form, skills: e.target.value})} placeholder="First Aid, Driving, etc." />
                          : <div style={{ fontSize: 16, fontWeight: 600 }}>{profile?.skills || 'Not set'}</div>}
              </div>
              <div>
                <label className="form-label">Certificate URL (Training/Medical)</label>
                {editMode ? <input className="form-input" type="url" value={form.certificateUrl} onChange={e => setForm({...form, certificateUrl: e.target.value})} />
                          : <div style={{ fontSize: 14 }}>{profile?.certificateUrl ? <a href={profile.certificateUrl} target="_blank" rel="noreferrer">View Document</a> : 'None'}</div>}
              </div>
              <div>
                <label className="form-label">Active Duty Readiness</label>
                {editMode ? (
                  <select className="form-select" value={form.isAvailable} onChange={e => setForm({...form, isAvailable: e.target.value === 'true'})}>
                    <option value="true">Ready for Deployment</option>
                    <option value="false">Off Duty</option>
                  </select>
                ) : (
                  <div style={{ fontSize: 16, fontWeight: 600, color: profile?.isAvailable ? '#10B981' : '#EF4444' }}>
                    {profile?.isAvailable ? 'ON DUTY' : 'OFF DUTY'}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Current Assignment */}
          <div className="glass-card animate-slide-up stagger-3" style={{ padding: 24, borderTop: '4px solid var(--accent-blue)' }}>
            <h3 style={{ fontSize: 14, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--text-secondary)', marginBottom: 16 }}>Current Assignment</h3>
            {profile?.assignedDisasterId ? (
              <div>
                <div style={{ fontSize: 40, marginBottom: 8 }}>🚨</div>
                <div style={{ fontSize: 16, fontWeight: 700 }}>Disaster ID: {profile.assignedDisasterId}</div>
                <button className="btn btn-secondary btn-sm" style={{ marginTop: 12, width: '100%' }} onClick={() => navigate('/assigned-disasters')}>View Operation</button>
              </div>
            ) : (
              <div style={{ color: 'var(--text-muted)' }}>You are currently on standby. No active deployment.</div>
            )}
          </div>

          {/* Leaderboard */}
          <div className="glass-card animate-slide-up stagger-4" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 14, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--text-secondary)' }}>Leaderboard</h3>
              <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--accent-amber)' }}>⭐ {profile?.points} Pts</div>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {leaderboard.map((v, idx) => (
                <div key={v.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 8, borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <div style={{ width: 24, height: 24, borderRadius: '50%', background: idx === 0 ? '#F59E0B' : 'var(--bg-panel)', color: idx === 0 ? 'white' : 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800 }}>
                      {idx + 1}
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{v.user?.name || `Volunteer #${v.id}`}</span>
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent-amber)' }}>{v.points}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VolunteerDashboard;
