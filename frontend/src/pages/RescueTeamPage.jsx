import React, { useState } from 'react';
import { useFetch } from '../hooks/useFetch';
import { teamService } from '../services/teamService';
import { StatusBadge } from '../components/Badges';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';

const emptyForm = { teamName: '', leaderName: '', contactNumber: '', capacity: 10, currentLocation: '', status: 'AVAILABLE' };

const RescueTeamPage = () => {
  const { data: teams, loading, refetch } = useFetch(() => teamService.getAll());
  const [modal, setModal] = useState(false);
  const [deployModal, setDeployModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deployId, setDeployId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deployLocation, setDeployLocation] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const openAdd = () => { setEditId(null); setForm(emptyForm); setModal(true); };
  const openEdit = (t) => { setEditId(t.id); setForm(t); setModal(true); };
  const openDeploy = (id) => { setDeployId(id); setDeployLocation(''); setDeployModal(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editId) await teamService.update(editId, form);
      else await teamService.create(form);
      toast.success(editId ? 'Team updated!' : 'Team created!');
      setModal(false); refetch();
    } catch (err) { toast.error('Failed'); }
    finally { setSaving(false); }
  };

  const handleDeploy = async () => {
    try { await teamService.deploy(deployId, deployLocation); toast.success('Team deployed!'); setDeployModal(false); refetch(); }
    catch (err) { toast.error('Deploy failed'); }
  };

  const handleRecall = async (id) => {
    try { await teamService.recall(id); toast.success('Team recalled'); refetch(); }
    catch (err) { toast.error('Failed'); }
  };

  const handleAvailable = async (id) => {
    try { await teamService.markAvailable(id); toast.success('Team marked available'); refetch(); }
    catch (err) { toast.error('Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this team?')) return;
    try { await teamService.delete(id); toast.success('Deleted'); refetch(); }
    catch (err) { toast.error('Failed'); }
  };

  const statusColor = { AVAILABLE: 'var(--accent-green)', DEPLOYED: 'var(--accent-red)', RETURNING: 'var(--accent-amber)' };

  return (
    <div className="page-content fade-in">
      <div className="page-header">
        <div><h1>🚒 Rescue Teams</h1><p>{(teams || []).length} teams registered</p></div>
        <button className="btn btn-primary" onClick={openAdd}>＋ Add Team</button>
      </div>

      {loading ? <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Loading...</div> : (
        <div className="team-grid">
          {(teams || []).map(t => (
            <div key={t.id} className="team-card" style={{ borderTop: `3px solid ${statusColor[t.status]}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{t.teamName}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 2 }}>👤 {t.leaderName}</div>
                </div>
                <StatusBadge status={t.status} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>📞 {t.contactNumber || 'N/A'}</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>📍 {t.currentLocation || 'Base'}</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>👥 Capacity: {t.capacity}</div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className="btn btn-ghost btn-sm" onClick={() => openEdit(t)}>✏️ Edit</button>
                {t.status === 'AVAILABLE' && <button className="btn btn-primary btn-sm" onClick={() => openDeploy(t.id)}>🚀 Deploy</button>}
                {t.status === 'DEPLOYED' && <button className="btn btn-warning btn-sm" onClick={() => handleRecall(t.id)}>↩️ Recall</button>}
                {t.status === 'RETURNING' && <button className="btn btn-success btn-sm" onClick={() => handleAvailable(t.id)}>✅ Available</button>}
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(t.id)}>🗑️</button>
              </div>
            </div>
          ))}
          {(!teams || teams.length === 0) && <div className="empty-state"><div className="empty-icon">🚒</div><p>No teams registered yet</p></div>}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? '✏️ Edit Team' : '🚒 Add Rescue Team'}
        footer={<><button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button></>}>
        <div className="form-group"><label className="form-label">Team Name</label><input className="form-input" name="teamName" value={form.teamName} onChange={handleChange} placeholder="Alpha Strike Team" /></div>
        <div className="form-group"><label className="form-label">Leader Name</label><input className="form-input" name="leaderName" value={form.leaderName} onChange={handleChange} placeholder="Captain Smith" /></div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Contact Number</label><input className="form-input" name="contactNumber" value={form.contactNumber} onChange={handleChange} placeholder="+1234567890" /></div>
          <div className="form-group"><label className="form-label">Capacity</label><input className="form-input" type="number" name="capacity" value={form.capacity} onChange={handleChange} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Status</label>
            <select className="form-select" name="status" value={form.status} onChange={handleChange}>
              {['AVAILABLE','DEPLOYED','RETURNING'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group"><label className="form-label">Current Location</label><input className="form-input" name="currentLocation" value={form.currentLocation} onChange={handleChange} placeholder="Base Station" /></div>
        </div>
      </Modal>

      <Modal open={deployModal} onClose={() => setDeployModal(false)} title="🚀 Deploy Team"
        footer={<><button className="btn btn-secondary" onClick={() => setDeployModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleDeploy}>Deploy</button></>}>
        <div className="form-group">
          <label className="form-label">Deployment Location</label>
          <input className="form-input" value={deployLocation} onChange={e => setDeployLocation(e.target.value)} placeholder="Enter disaster zone location..." />
        </div>
      </Modal>
    </div>
  );
};

export default RescueTeamPage;
