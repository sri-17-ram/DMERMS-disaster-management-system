import React, { useState, useEffect, useRef } from 'react';
import { useFetch } from '../hooks/useFetch';
import { reportService } from '../services/dashboardService';
import { disasterService } from '../services/disasterService';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import { toast } from 'react-toastify';
import { formatDate } from '../utils/helpers';
import axiosInstance from '../services/axiosInstance';

import { saveReportOffline, getPendingReports, deleteReport } from '../utils/offlineStorage';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

const schema = yup.object({
  disasterId: yup.string().required('Select a disaster'),
  description: yup.string().required('Description required'),
  latitude: yup.number().transform((value, originalValue) => (originalValue === '' ? null : value)).nullable(),
  longitude: yup.number().transform((value, originalValue) => (originalValue === '' ? null : value)).nullable()
});
const IncidentReportPage = () => {
  const { isAdmin } = useAuth();
  const fetchFn = isAdmin() ? () => reportService.getAll() : () => reportService.getMy();
  const { data: reports, loading, refetch } = useFetch(fetchFn);
  const { data: disasters } = useFetch(() => disasterService.getAll());
  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { disasterId: '', description: '', latitude: '', longitude: '' }
  });
  const [modal, setModal] = useState(false);
  const [photoModal, setPhotoModal] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const watchIdRef = useRef(null);
  const lastPushRef = useRef(0);

  const resetForm = () => {
    reset();
    setPhotoFile(null);
    setPhotoPreview(null);
  };

  // ── GPS watchPosition: push coordinates every 60s to backend ─────────────
  useEffect(() => {
    if (!navigator.geolocation) return;

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const now = Date.now();
        if (now - lastPushRef.current < 60_000) return;
        lastPushRef.current = now;
        axiosInstance.post('/location/update', {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        }).catch(() => {}); // silent — non-critical
      },
      () => {}, // ignore errors silently
      { enableHighAccuracy: true, maximumAge: 30000 }
    );

    return () => {
      if (watchIdRef.current != null) navigator.geolocation.clearWatch(watchIdRef.current);
    };
  }, []);

  // ── Auto-sync offline queue when connection restores ──────────────────────
  useEffect(() => {
    const syncOnReconnect = async () => {
      const pending = await getPendingReports();
      let synced = 0;
      for (const report of pending) {
          try {
              const { id, timestamp, ...data } = report;
              await axiosInstance.post(`/reports?disasterId=${data.disasterId}`, data.data);
              await deleteReport(id);
              synced++;
          } catch {}
      }
      if (synced > 0) {
        toast.success(`Synced ${synced} offline report(s)`);
        refetch();
      }
    };
    window.addEventListener('online', syncOnReconnect);
    return () => window.removeEventListener('online', syncOnReconnect);
  }, [refetch]);


  const detectGps = () => {
    if (!navigator.geolocation) { toast.error('Geolocation not supported'); return; }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      pos => { 
        setValue('latitude', pos.coords.latitude.toFixed(6));
        setValue('longitude', pos.coords.longitude.toFixed(6));
        setGpsLoading(false); 
        toast.success('GPS captured!'); 
      },
      () => { toast.error('GPS access denied'); setGpsLoading(false); }
    );
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size exceeds 10MB limit');
      return;
    }
    
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Invalid file type. Only JPG, PNG, and WEBP are allowed');
      return;
    }
    
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));

    // Phase 7 Requirement: Automatically get current GPS location when photo is added
    detectGps();
  };

  const removePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      if (!navigator.onLine) {
        toast.warning('No connection — offline reports do not support image upload yet. Please wait for connection.');
        setSaving(false);
        return;
      }

      const formData = new FormData();
      formData.append('report', new Blob([JSON.stringify({
        description: data.description,
        latitude: data.latitude,
        longitude: data.longitude
      })], { type: 'application/json' }));
      
      if (photoFile) {
        formData.append('photo', photoFile);
      }
      
      await axiosInstance.post(`/reports?disasterId=${data.disasterId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Report submitted successfully');
      setModal(false);
      resetForm();
      refetch();
    } catch (err) { toast.error('Failed to submit report'); }
    finally { setSaving(false); }
  };

  const handleVerify = async (id) => {
    try { await reportService.verify(id); toast.success('Report verified!'); refetch(); }
    catch (err) { toast.error('Failed'); }
  };

  const activeDisasters = (disasters || []).filter(d => d.status === 'ACTIVE');

  return (
    <div className="page-content fade-in">
      <div className="page-header">
        <div><h1>📋 Incident Reports</h1><p>{(reports || []).length} report(s)</p></div>
        <button className="btn btn-primary" onClick={() => setModal(true)}>＋ Submit Report</button>
      </div>

      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div> : (
          <table className="data-table">
            <thead><tr><th>Disaster</th><th>Description</th><th>Photo</th><th>Reporter</th><th>GPS</th><th>Verified</th><th>Reported At</th>{isAdmin() && <th>Actions</th>}</tr></thead>
            <tbody>
              {(reports || []).map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 600, fontSize: 13 }}>{r.disaster?.title}</td>
                  <td style={{ maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 13 }}>{r.description}</td>
                  <td>
                    {r.photoPath ? (
                      <img 
                        src={`http://localhost:8080/${r.photoPath}`} 
                        alt="Incident" 
                        style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 4, cursor: 'pointer', border: '1px solid var(--border)' }} 
                        onClick={() => { setSelectedPhoto(`http://localhost:8080/${r.photoPath}`); setPhotoModal(true); }}
                      />
                    ) : <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>No Photo Available</span>}
                  </td>
                  <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{r.reportedBy?.name}</td>
                  <td style={{ fontSize: 12 }}>
                    {r.latitude && r.longitude ? <span className="mono" style={{ color: 'var(--accent-green)' }}>📍 {r.latitude?.toFixed(4)}, {r.longitude?.toFixed(4)}</span> : <span style={{ color: 'var(--text-muted)' }}>N/A</span>}
                  </td>
                  <td>{r.verified ? <span className="badge badge-sent">✓ Verified</span> : <span className="badge badge-pending">Pending</span>}</td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{formatDate(r.reportedAt)}</td>
                  {isAdmin() && <td>{!r.verified && <button className="btn btn-success btn-sm" onClick={() => handleVerify(r.id)}>✅ Verify</button>}</td>}
                </tr>
              ))}
              {(!reports || reports.length === 0) && <tr><td colSpan={7}><div className="empty-state"><div className="empty-icon">📋</div><p>No reports yet</p></div></td></tr>}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={modal} onClose={() => { setModal(false); resetForm(); }} title="📋 Submit Incident Report"
        footer={<><button className="btn btn-secondary" onClick={() => { setModal(false); resetForm(); }}>Cancel</button><button className="btn btn-primary" onClick={handleSubmit(onSubmit)} disabled={saving}>{saving ? 'Submitting...' : 'Submit Report'}</button></>}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-group"><label className="form-label">Related Disaster</label>
            <select className="form-select" {...register('disasterId')}>
              <option value="">-- Select Active Disaster --</option>
              {activeDisasters.map(d => <option key={d.id} value={d.id}>{d.title} ({d.location})</option>)}
            </select>
            {errors.disasterId && <div style={{ color: 'var(--severity-critical)', fontSize: 12, marginTop: 4 }}>{errors.disasterId.message}</div>}
          </div>
          <div className="form-group"><label className="form-label">Description</label>
            <textarea className="form-textarea" {...register('description')} placeholder="Describe what you observed..." style={{ minHeight: 100 }} />
            {errors.description && <div style={{ color: 'var(--severity-critical)', fontSize: 12, marginTop: 4 }}>{errors.description.message}</div>}
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 16 }}>
            <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label className="form-label">Latitude</label>
              <input className="form-input" type="number" step="any" {...register('latitude')} placeholder="Auto-detect below" />
              {errors.latitude && <div style={{ color: 'var(--severity-critical)', fontSize: 12, marginTop: 4 }}>{errors.latitude.message}</div>}
            </div>
            <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label className="form-label">Longitude</label>
              <input className="form-input" type="number" step="any" {...register('longitude')} />
              {errors.longitude && <div style={{ color: 'var(--severity-critical)', fontSize: 12, marginTop: 4 }}>{errors.longitude.message}</div>}
            </div>
            <button type="button" className="btn btn-success" onClick={detectGps} disabled={gpsLoading} style={{ whiteSpace: 'nowrap', marginTop: 22 }}>
              {gpsLoading ? '⏳' : '📍 GPS'}
            </button>
          </div>
          <div className="form-group">
            <label className="form-label">📷 Upload Incident Photo</label>
            {!photoPreview ? (
              <div 
                style={{ border: '2px dashed var(--border)', borderRadius: 8, padding: 32, textAlign: 'center', background: 'var(--bg-panel)' }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); if(e.dataTransfer.files[0]) handleFileChange({ target: { files: e.dataTransfer.files } }); }}
              >
                <div style={{ fontSize: 32, marginBottom: 8 }}>📷</div>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 12 }}>Upload Incident Photo</div>
                
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 12 }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => document.getElementById('cameraUpload').click()}>
                    📷 Take Photo
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => document.getElementById('galleryUpload').click()}>
                    📁 Browse Gallery
                  </button>
                </div>
                
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Or drag & drop here (JPG, PNG, WEBP up to 10MB)</div>
                
                <input id="cameraUpload" type="file" style={{ display: 'none' }} accept="image/*" capture="environment" onChange={handleFileChange} />
                <input id="galleryUpload" type="file" style={{ display: 'none' }} accept="image/jpeg, image/png, image/webp" onChange={handleFileChange} />
              </div>
            ) : (
              <div style={{ padding: 16, border: '1px solid var(--border)', borderRadius: 8, background: 'var(--bg-panel)' }}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                  <img src={photoPreview} alt="Preview" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{photoFile?.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{(photoFile?.size / 1024 / 1024).toFixed(2)} MB</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => document.getElementById('cameraUpload').click()}>
                    🔄 Replace
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={removePhoto} style={{ background: '#EF4444', color: 'white', border: 'none' }}>
                    🗑️ Remove
                  </button>
                </div>
              </div>
            )}
          </div>
        </form>
      </Modal>

      <Modal open={photoModal} onClose={() => setPhotoModal(false)} title="📷 Incident Photo">
        {selectedPhoto && <img src={selectedPhoto} alt="Incident Large" style={{ width: '100%', borderRadius: 8, maxHeight: '70vh', objectFit: 'contain' }} />}
      </Modal>
    </div>
  );
};

export default IncidentReportPage;
