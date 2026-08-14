import React, { useState } from 'react';
import { useFetch } from '../hooks/useFetch';
import { operationService } from '../services/operationService';
import { disasterService } from '../services/disasterService';
import { teamService } from '../services/teamService';
import { StatusBadge } from '../components/Badges';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';
import { formatDate } from '../utils/helpers';

const emptyForm = { operationName: '', notes: '' };

const RescueOperationsPage = () => {
  const { data: rawOps, loading, refetch } = useFetch(() => operationService.getAll());
  const { data: rawDisasters } = useFetch(() => disasterService.getAll());
  const { data: rawTeams } = useFetch(() => teamService.getAll());

  const operations = Array.isArray(rawOps) ? rawOps : (rawOps?.data || []);
  const disasters = Array.isArray(rawDisasters) ? rawDisasters : (rawDisasters?.data || []);
  const teams = Array.isArray(rawTeams) ? rawTeams : (rawTeams?.data || []);
  const [modal, setModal] = useState(false);
  const [outcomeModal, setOutcomeModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [opIds, setOpIds] = useState({ disasterId: '', teamId: '' });
  const [outcome, setOutcome] = useState({ id: null, survivorsRescued: 0, fatalities: 0, notes: '' });
  const [saving, setSaving] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleCreate = async () => {
    if (!opIds.disasterId || !opIds.teamId || !form.operationName) { toast.error('Fill all required fields'); return; }
    setSaving(true);
    try {
      await operationService.create({ operationName: form.operationName, notes: form.notes }, opIds.disasterId, opIds.teamId);
      toast.success('Operation started!'); setModal(false); refetch();
    } catch (err) { toast.error('Failed to start operation'); }
    finally { setSaving(false); }
  };

  const handleOutcome = async () => {
    try {
      await operationService.updateOutcome(outcome.id, { survivorsRescued: outcome.survivorsRescued, fatalities: outcome.fatalities, notes: outcome.notes });
      toast.success('Outcome logged!'); setOutcomeModal(false); refetch();
    } catch (err) { toast.error('Failed'); }
  };

  const handleComplete = async (id) => {
    try { await operationService.complete(id); toast.success('Operation completed!'); refetch(); }
    catch (err) { toast.error('Failed'); }
  };

  const handleAbort = async (id) => {
    if (!window.confirm('Abort this operation?')) return;
    try { await operationService.abort(id); toast.success('Operation aborted'); refetch(); }
    catch (err) { toast.error('Failed'); }
  };

  const activeDisasters = (disasters || []).filter(d => d.status === 'ACTIVE');
  const availableTeams = (teams || []).filter(t => t.status === 'AVAILABLE' || t.status === 'DEPLOYED');

  return (
    <div className="page-content fade-in">
      <div className="page-header">
        <div><h1>⚙️ Rescue Operations</h1><p>{(operations || []).filter(o => o.status === 'ONGOING').length} ongoing operations</p></div>
        <button className="btn btn-primary" onClick={() => { setForm(emptyForm); setOpIds({ disasterId: '', teamId: '' }); setModal(true); }}>＋ Start Operation</button>
      </div>

      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div> : (
          <table className="data-table">
            <thead><tr><th>Operation</th><th>Disaster</th><th>Team</th><th>Status</th><th>Rescued</th><th>Fatalities</th><th>Start Time</th><th>Actions</th></tr></thead>
            <tbody>
              {(operations || []).map(op => (
                <tr key={op.id}>
                  <td style={{ fontWeight: 600 }}>{op.operationName}</td>
                  <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{op.disaster?.title}</td>
                  <td style={{ fontSize: 13 }}>🚒 {op.team?.teamName}</td>
                  <td><StatusBadge status={op.status} /></td>
                  <td><span className="mono" style={{ color: 'var(--accent-green)' }}>👤 {op.survivorsRescued}</span></td>
                  <td><span className="mono" style={{ color: op.fatalities > 0 ? 'var(--accent-red)' : 'var(--text-muted)' }}>💀 {op.fatalities}</span></td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{formatDate(op.startTime)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => { setOutcome({ id: op.id, survivorsRescued: op.survivorsRescued, fatalities: op.fatalities, notes: op.notes || '' }); setOutcomeModal(true); }}>📊 Log</button>
                      {op.status === 'ONGOING' && <button className="btn btn-success btn-sm" onClick={() => handleComplete(op.id)}>✅ Complete</button>}
                      {op.status === 'ONGOING' && <button className="btn btn-danger btn-sm" onClick={() => handleAbort(op.id)}>⛔ Abort</button>}
                    </div>
                  </td>
                </tr>
              ))}
              {(!operations || operations.length === 0) && <tr><td colSpan={8}><div className="empty-state"><div className="empty-icon">⚙️</div><p>No operations found</p></div></td></tr>}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="⚙️ Start Rescue Operation"
        footer={<><button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleCreate} disabled={saving}>{saving ? 'Starting...' : 'Start'}</button></>}>
        <div className="form-group"><label className="form-label">Operation Name</label><input className="form-input" name="operationName" value={form.operationName} onChange={handleChange} placeholder="Op. Phoenix" /></div>
        <div className="form-group"><label className="form-label">Assign to Disaster</label>
          <select className="form-select" value={opIds.disasterId} onChange={e => setOpIds(f => ({ ...f, disasterId: e.target.value }))}>
            <option value="">-- Select Active Disaster --</option>
            {activeDisasters.map(d => <option key={d.id} value={d.id}>{d.title}</option>)}
          </select>
        </div>
        <div className="form-group"><label className="form-label">Assign Team</label>
          <select className="form-select" value={opIds.teamId} onChange={e => setOpIds(f => ({ ...f, teamId: e.target.value }))}>
            <option value="">-- Select Team --</option>
            {availableTeams.map(t => <option key={t.id} value={t.id}>{t.teamName} ({t.status})</option>)}
          </select>
        </div>
        <div className="form-group"><label className="form-label">Notes</label><textarea className="form-textarea" name="notes" value={form.notes} onChange={handleChange} placeholder="Operation briefing..." /></div>
      </Modal>

      <Modal open={outcomeModal} onClose={() => setOutcomeModal(false)} title="📊 Log Operation Outcome"
        footer={<><button className="btn btn-secondary" onClick={() => setOutcomeModal(false)}>Cancel</button><button className="btn btn-success" onClick={handleOutcome}>Save</button></>}>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Survivors Rescued</label><input className="form-input" type="number" min={0} value={outcome.survivorsRescued} onChange={e => setOutcome(o => ({ ...o, survivorsRescued: parseInt(e.target.value) }))} /></div>
          <div className="form-group"><label className="form-label">Fatalities</label><input className="form-input" type="number" min={0} value={outcome.fatalities} onChange={e => setOutcome(o => ({ ...o, fatalities: parseInt(e.target.value) }))} /></div>
        </div>
        <div className="form-group"><label className="form-label">Field Notes</label><textarea className="form-textarea" value={outcome.notes} onChange={e => setOutcome(o => ({ ...o, notes: e.target.value }))} placeholder="Operation field notes..." /></div>
      </Modal>
    </div>
  );
};

export default RescueOperationsPage;
