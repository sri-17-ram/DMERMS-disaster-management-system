import React, { useState } from 'react';
import { useFetch } from '../hooks/useFetch';
import { disasterService } from '../services/disasterService';
import { SeverityBadge, StatusBadge } from '../components/Badges';
import Modal from '../components/Modal';
import DecisionSupportPanel from '../components/DecisionSupportPanel';
import { formatDate, downloadBlob } from '../utils/helpers';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const emptyForm = { title: '', type: 'FLOOD', severity: 'MEDIUM', location: '', latitude: '', longitude: '', description: '', status: 'ACTIVE' };

const DisasterManagementPage = () => {
  const { user, isAdmin } = useAuth();
  const isAssignedRoute = window.location.pathname.includes('/assigned-disasters') || window.location.pathname.includes('/district-disasters') || window.location.pathname.includes('/nearby-disasters');
  const fetchMethod = isAssignedRoute && (user?.role === 'FIELD_AGENT' || user?.role === 'RESCUE_TEAM_COORDINATOR') 
                      ? disasterService.getAssigned 
                      : disasterService.getAll;

  const { data: rawDisasters, loading, refetch } = useFetch(fetchMethod);
  const disasters = Array.isArray(rawDisasters) ? rawDisasters : (rawDisasters?.data || []);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [filters, setFilters] = useState({ type: '', severity: '', status: '' });
  const [saving, setSaving] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const openAdd = () => { setEditId(null); setForm(emptyForm); setModal(true); };
  const openEdit = (d) => { setEditId(d.id); setForm({ ...d, severity: d.severity || d.priority || 'MEDIUM', latitude: d.latitude || '', longitude: d.longitude || '' }); setModal(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      const selectedSeverity = form.severity || form.priority || 'MEDIUM';
      const payload = { 
        ...form, 
        priority: selectedSeverity,
        severity: selectedSeverity,
        severityScore: selectedSeverity === 'CRITICAL' ? 10 : selectedSeverity === 'HIGH' ? 8 : selectedSeverity === 'MEDIUM' ? 5 : 2,
        latitude: form.latitude ? parseFloat(form.latitude) : null, 
        longitude: form.longitude ? parseFloat(form.longitude) : null 
      };
      if (editId) await disasterService.update(editId, payload);
      else await disasterService.create(payload, user?.userId);
      toast.success(editId ? 'Disaster updated!' : 'Disaster declared!');
      setModal(false); refetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this disaster?')) return;
    try { await disasterService.delete(id); toast.success('Deleted'); refetch(); }
    catch (err) { toast.error('Delete failed'); }
  };

  const handleStatus = async (id, status) => {
    try { await disasterService.updateStatus(id, status); toast.success('Status updated'); refetch(); }
    catch (err) { toast.error('Failed'); }
  };

  const handleEscalate = async (id) => {
    try { await disasterService.escalate(id); toast.success('Severity escalated!'); refetch(); }
    catch (err) { toast.error('Failed'); }
  };

  const handleExportPdf = async (id, title) => {
    try {
      const res = await disasterService.exportPdf(id);
      downloadBlob(res.data, `disaster-report-${id}.pdf`);
      toast.success('PDF downloaded!');
    } catch (err) { toast.error('PDF export failed'); }
  };

  const filtered = (disasters || []).filter(d =>
    (!filters.type || d.type === filters.type) &&
    (!filters.severity || d.severity === filters.severity) &&
    (!filters.status || d.status === filters.status)
  );

  return (
    <div className="page-content fade-in">
      <div className="page-header">
        <div><h1>🌊 Disaster Management</h1><p>{filtered.length} disaster(s) listed</p></div>
        <button className="btn btn-primary" onClick={openAdd}>＋ Declare Disaster</button>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <select className="filter-select" value={filters.type} onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}>
          <option value="">All Types</option>
          {['FLOOD','EARTHQUAKE','FIRE','CYCLONE','OTHER'].map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select className="filter-select" value={filters.severity} onChange={e => setFilters(f => ({ ...f, severity: e.target.value }))}>
          <option value="">All Severity</option>
          {['LOW','MEDIUM','HIGH','CRITICAL'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="filter-select" value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
          <option value="">All Status</option>
          {['ACTIVE','RESOLVED','MONITORING'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <button className="btn btn-ghost btn-sm" onClick={() => setFilters({ type: '', severity: '', status: '' })}>Clear</button>
      </div>

      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div> : (
          <table className="data-table">
            <thead><tr><th>Title</th><th>Type</th><th>Severity</th><th>Location</th><th>Status</th><th>Reported</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(d => (
                <tr key={d.id}>
                  <td style={{ fontWeight: 600 }}>{d.title}</td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{d.type}</td>
                  <td><SeverityBadge severity={d.severity} /></td>
                  <td style={{ fontSize: 13 }}>📍 {d.location}</td>
                  <td><StatusBadge status={d.status} /></td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{formatDate(d.createdAt)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(d)}>✏️</button>
                      <button className="btn btn-warning btn-sm" onClick={() => handleEscalate(d.id)}>⬆️</button>
                      {d.status !== 'RESOLVED' && <button className="btn btn-success btn-sm" onClick={() => handleStatus(d.id, 'RESOLVED')}>✅</button>}
                      {d.status !== 'MONITORING' && <button className="btn btn-ghost btn-sm" onClick={() => handleStatus(d.id, 'MONITORING')}>👁️</button>}
                      {isAdmin() && <button className="btn btn-secondary btn-sm" onClick={() => handleExportPdf(d.id, d.title)}>📄</button>}
                      {isAdmin() && <button className="btn btn-danger btn-sm" onClick={() => handleDelete(d.id)}>🗑️</button>}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7}><div className="empty-state"><div className="empty-icon">🌊</div><p>No disasters found</p></div></td></tr>}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? '✏️ Edit Disaster' : '🌊 Declare New Disaster'}
        footer={<><button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button></>}>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Title</label><input className="form-input" name="title" value={form.title} onChange={handleChange} placeholder="Disaster title" required /></div>
          <div className="form-group"><label className="form-label">Type</label>
            <select className="form-select" name="type" value={form.type} onChange={handleChange}>
              {['FLOOD','EARTHQUAKE','FIRE','CYCLONE','OTHER'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Severity</label>
            <select className="form-select" name="severity" value={form.severity} onChange={handleChange}>
              {['LOW','MEDIUM','HIGH','CRITICAL'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group"><label className="form-label">Status</label>
            <select className="form-select" name="status" value={form.status} onChange={handleChange}>
              {['ACTIVE','MONITORING','RESOLVED'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group"><label className="form-label">Location</label><input className="form-input" name="location" value={form.location} onChange={handleChange} placeholder="City, Region" /></div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Latitude</label><input className="form-input" name="latitude" type="number" step="any" value={form.latitude} onChange={handleChange} placeholder="e.g. 28.6139" /></div>
          <div className="form-group"><label className="form-label">Longitude</label><input className="form-input" name="longitude" type="number" step="any" value={form.longitude} onChange={handleChange} placeholder="e.g. 77.2090" /></div>
        </div>
        <div className="form-group"><label className="form-label">Description</label><textarea className="form-textarea" name="description" value={form.description} onChange={handleChange} placeholder="Describe the disaster..." /></div>
        
        {editId && form.latitude && form.longitude && (
          <div style={{ marginTop: 24, paddingTop: 24, borderTop: '1px solid var(--border)' }}>
            <DecisionSupportPanel disasterLat={parseFloat(form.latitude)} disasterLng={parseFloat(form.longitude)} />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DisasterManagementPage;
