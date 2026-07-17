import React, { useState } from 'react';
import { useFetch } from '../hooks/useFetch';
import { resourceService } from '../services/resourceService';
import { disasterService } from '../services/disasterService';
import { StatusBadge } from '../components/Badges';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';
import { formatDate } from '../utils/helpers';

const emptyForm = { name: '', type: 'MEDICAL', quantity: 0, maxQuantity: 100, unit: 'units', location: '', status: 'AVAILABLE' };

const ResourceTrackerPage = () => {
  const { data: resources, loading, refetch } = useFetch(() => resourceService.getAll());
  const { data: disasters } = useFetch(() => disasterService.getAll());
  const [modal, setModal] = useState(false);
  const [allocModal, setAllocModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [allocId, setAllocId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [allocForm, setAllocForm] = useState({ disasterId: '', quantity: 1 });
  const [typeFilter, setTypeFilter] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const openAdd = () => { setEditId(null); setForm(emptyForm); setModal(true); };
  const openEdit = (r) => { setEditId(r.id); setForm({ ...r, maxQuantity: r.maxQuantity || r.quantity }); setModal(true); };
  const openAlloc = (id) => { setAllocId(id); setAllocForm({ disasterId: '', quantity: 1 }); setAllocModal(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = { ...form, quantity: parseInt(form.quantity), maxQuantity: parseInt(form.maxQuantity) };
      if (editId) await resourceService.update(editId, payload);
      else await resourceService.create(payload);
      toast.success(editId ? 'Resource updated!' : 'Resource added!');
      setModal(false); refetch();
    } catch (err) { toast.error('Failed'); }
    finally { setSaving(false); }
  };

  const handleAllocate = async () => {
    try {
      await resourceService.allocate(allocId, parseInt(allocForm.disasterId), parseInt(allocForm.quantity));
      toast.success('Resource allocated!');
      setAllocModal(false); refetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Allocation failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resource?')) return;
    try { await resourceService.delete(id); toast.success('Deleted'); refetch(); }
    catch (err) { toast.error('Failed'); }
  };

  const getProgressColor = (qty, max) => {
    const pct = (qty / Math.max(max, 1)) * 100;
    if (pct < 20) return 'critical';
    if (pct < 50) return 'warning';
    return 'ok';
  };

  const filtered = (resources || []).filter(r => !typeFilter || r.type === typeFilter);
  const activeDisasters = (disasters || []).filter(d => d.status === 'ACTIVE');

  return (
    <div className="page-content fade-in">
      <div className="page-header">
        <div><h1>📦 Resource Tracker</h1><p>{filtered.length} resources tracked</p></div>
        <button className="btn btn-primary" onClick={openAdd}>＋ Add Resource</button>
      </div>

      <div className="filter-bar">
        {['', 'MEDICAL', 'FOOD', 'SHELTER', 'EQUIPMENT', 'VEHICLE'].map(t => (
          <button key={t} className={`btn ${typeFilter === t ? 'btn-primary' : 'btn-ghost'} btn-sm`} onClick={() => setTypeFilter(t)}>
            {t || 'All Types'}
          </button>
        ))}
      </div>

      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div> : (
          <table className="data-table">
            <thead><tr><th>Name</th><th>Type</th><th>Quantity / Stock</th><th>Location</th><th>Status</th><th>Updated</th><th>Actions</th></tr></thead>
            <tbody>
              {filtered.map(r => {
                const max = r.maxQuantity || Math.max(r.quantity, 1);
                const pct = Math.min(100, Math.round((r.quantity / max) * 100));
                const color = getProgressColor(r.quantity, max);
                return (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{r.name}</td>
                    <td><span className="badge badge-field" style={{ fontSize: 11 }}>{r.type}</span></td>
                    <td style={{ minWidth: 160 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12 }}>
                            <span className="mono">{r.quantity} {r.unit}</span>
                            <span style={{ color: color === 'critical' ? 'var(--accent-red)' : 'var(--text-muted)' }}>{pct}%</span>
                          </div>
                          <div className="progress-bar"><div className={`progress-fill ${color}`} style={{ width: `${pct}%` }} /></div>
                        </div>
                      </div>
                      {pct < 20 && <span style={{ fontSize: 10, color: 'var(--accent-red)', display: 'block', marginTop: 4 }}>⚠️ CRITICAL LOW STOCK</span>}
                    </td>
                    <td style={{ fontSize: 13 }}>📍 {r.location}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{formatDate(r.lastUpdated)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(r)}>✏️</button>
                        <button className="btn btn-warning btn-sm" onClick={() => openAlloc(r.id)}>📤 Allocate</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && <tr><td colSpan={7}><div className="empty-state"><div className="empty-icon">📦</div><p>No resources found</p></div></td></tr>}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? '✏️ Edit Resource' : '📦 Add Resource'}
        footer={<><button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button></>}>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Name</label><input className="form-input" name="name" value={form.name} onChange={handleChange} placeholder="Medical Kits" /></div>
          <div className="form-group"><label className="form-label">Type</label>
            <select className="form-select" name="type" value={form.type} onChange={handleChange}>
              {['MEDICAL','FOOD','SHELTER','EQUIPMENT','VEHICLE'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Quantity</label><input className="form-input" type="number" name="quantity" value={form.quantity} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Max Quantity</label><input className="form-input" type="number" name="maxQuantity" value={form.maxQuantity} onChange={handleChange} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Unit</label><input className="form-input" name="unit" value={form.unit} onChange={handleChange} placeholder="units / kg / liters" /></div>
          <div className="form-group"><label className="form-label">Status</label>
            <select className="form-select" name="status" value={form.status} onChange={handleChange}>
              {['AVAILABLE','IN_USE','DEPLETED'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group"><label className="form-label">Location</label><input className="form-input" name="location" value={form.location} onChange={handleChange} placeholder="Warehouse A" /></div>
      </Modal>

      <Modal open={allocModal} onClose={() => setAllocModal(false)} title="📤 Allocate Resource"
        footer={<><button className="btn btn-secondary" onClick={() => setAllocModal(false)}>Cancel</button><button className="btn btn-warning" onClick={handleAllocate}>Allocate</button></>}>
        <div className="form-group"><label className="form-label">Select Active Disaster</label>
          <select className="form-select" value={allocForm.disasterId} onChange={e => setAllocForm(f => ({ ...f, disasterId: e.target.value }))}>
            <option value="">-- Select Disaster --</option>
            {activeDisasters.map(d => <option key={d.id} value={d.id}>{d.title} ({d.location})</option>)}
          </select>
        </div>
        <div className="form-group"><label className="form-label">Quantity to Allocate</label>
          <input className="form-input" type="number" min={1} value={allocForm.quantity} onChange={e => setAllocForm(f => ({ ...f, quantity: e.target.value }))} />
        </div>
      </Modal>
    </div>
  );
};

export default ResourceTrackerPage;
