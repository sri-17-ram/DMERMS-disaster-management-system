import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { reportService } from '../services/dashboardService';
import { disasterService } from '../services/disasterService';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import IncidentPhoto from '../components/IncidentPhoto';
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
  const location = useLocation();
  const { user, isAdmin } = useAuth();

  // Determine initial tab based on route
  const defaultTab = location.pathname === '/my-reports' ? 'my' : (isAdmin() || location.pathname === '/reports' ? 'all' : 'my');
  const [activeTab, setActiveTab] = useState(defaultTab);

  useEffect(() => {
    if (location.pathname === '/my-reports') {
      setActiveTab('my');
    } else if (location.pathname === '/reports') {
      setActiveTab('all');
    }
  }, [location.pathname]);

  const fetchFn = activeTab === 'all' ? () => reportService.getAll() : () => reportService.getMy();
  const { data: rawReports, loading, refetch } = useFetch(fetchFn, [activeTab]);
  const { data: rawDisasters } = useFetch(() => disasterService.getAll());
  const reports = Array.isArray(rawReports) ? rawReports : (rawReports?.data || []);
  const disasters = Array.isArray(rawDisasters) ? rawDisasters : (rawDisasters?.data || []);
  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { disasterId: '', description: '', latitude: '', longitude: '' }
  });
  const [modal, setModal] = useState(false);
  const [photoModal, setPhotoModal] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [photoError, setPhotoError] = useState(false);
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
    
    if (file.size > 25 * 1024 * 1024) {
      toast.error('File size exceeds 25MB limit');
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
      
      await axiosInstance.post(`/reports?disasterId=${data.disasterId}`, formData);
      toast.success('Report submitted successfully! Saved under My Submitted Reports.');
      setModal(false);
      resetForm();
      setActiveTab('my');
      refetch();
    } catch (err) { toast.error(err.response?.data?.message || err.message || 'Failed to submit report'); }
    finally { setSaving(false); }
  };

  const handleVerify = async (id) => {
    try { await reportService.verify(id); toast.success('Report verified!'); refetch(); }
    catch (err) { toast.error('Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this incident report?')) return;
    try {
      await reportService.delete(id);
      toast.success('Report deleted successfully!');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete report');
    }
  };

  const handleExport = async (format) => {
    try {
      toast.info(`Generating ${format.toUpperCase()} report...`);
      const response = await axiosInstance.get(`/reports/export/${format.toLowerCase()}`, {
        responseType: 'blob'
      });
      const ext = format === 'excel' ? 'xlsx' : format;
      const mime = format === 'pdf' ? 'application/pdf' : format === 'excel' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'text/csv';
      const blob = new Blob([response.data], { type: mime });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `DMERMS_Incident_Report.${ext}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success(`${format.toUpperCase()} report downloaded successfully!`);
    } catch (err) {
      toast.error(`Failed to export ${format.toUpperCase()} report`);
    }
  };

  const getPhotoUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return cleanPath;
  };

  const activeDisasters = (disasters || []).filter(d => d.status === 'ACTIVE');

  return (
    <div className="page-content fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1>📋 Incident Reports</h1>
          <p>{(reports || []).length} report(s) found in {activeTab === 'all' ? 'All System Reports' : 'My Submitted Reports'}</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary btn-sm" onClick={() => handleExport('pdf')} title="Download PDF Report">
            📄 PDF
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => handleExport('excel')} title="Download Excel Sheet">
            📊 Excel (XLSX)
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => handleExport('csv')} title="Download CSV Data">
            📝 CSV
          </button>
          <button className="btn btn-primary" onClick={() => setModal(true)}>
            ＋ Submit Report
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        <button 
          className={`btn ${activeTab === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('all')}
        >
          📋 All Incident Reports
        </button>
        <button 
          className={`btn ${activeTab === 'my' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('my')}
        >
          👤 My Submitted Reports
        </button>
      </div>

      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading && (!reports || reports.length === 0) ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div> : (
          <table className="data-table">
            <thead><tr><th>Disaster</th><th>Description</th><th>Photo</th><th>Reporter</th><th>GPS</th><th>Verified</th><th>Reported At</th><th>Actions</th></tr></thead>
            <tbody>
              {(reports || []).map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 600, fontSize: 13 }}>{r.disaster?.title}</td>
                  <td style={{ maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 13 }}>{r.description}</td>
                  <td>
                    <IncidentPhoto 
                      photoPath={r.photoPath} 
                      onOpenModal={(url) => { setSelectedPhoto(url); setPhotoError(false); setPhotoModal(true); }} 
                    />
                  </td>
                  <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{r.reportedBy?.name || 'Anonymous'}</td>
                  <td style={{ fontSize: 12 }}>
                    {r.latitude && r.longitude ? <span className="mono" style={{ color: 'var(--accent-green)' }}>📍 {r.latitude?.toFixed(4)}, {r.longitude?.toFixed(4)}</span> : <span style={{ color: 'var(--text-muted)' }}>N/A</span>}
                  </td>
                  <td>{r.verified ? <span className="badge badge-sent">✓ Verified</span> : <span className="badge badge-pending">Pending</span>}</td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{formatDate(r.reportedAt)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      {isAdmin() && !r.verified && (
                        <button className="btn btn-success btn-sm" style={{ padding: '4px 8px', fontSize: 12 }} onClick={() => handleVerify(r.id)}>
                          ✅ Verify
                        </button>
                      )}
                      {(isAdmin() || activeTab === 'my' || (user && (r.reportedBy?.id === user.userId || r.reportedBy?.id === user.id))) && (
                        <button className="btn btn-danger btn-sm" style={{ padding: '4px 8px', fontSize: 12 }} onClick={() => handleDelete(r.id)}>
                          🗑️ Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {(!reports || reports.length === 0) && (
                <tr>
                  <td colSpan={8}>
                    <div className="empty-state">
                      <div className="empty-icon">📋</div>
                      <p style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>No reports found in "{activeTab === 'all' ? 'All Incident Reports' : 'My Submitted Reports'}"</p>
                      <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                        {activeTab === 'my' 
                          ? "You haven't submitted any incident reports yet. Click '＋ Submit Report' above to report an incident."
                          : "No incident reports have been submitted in the system yet."}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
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
                
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Or drag & drop here (JPG, PNG, WEBP up to 25MB)</div>
                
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

      <Modal open={photoModal} onClose={() => { setPhotoModal(false); setPhotoError(false); }} title="📷 Incident Photo View">
        {selectedPhoto && !photoError ? (
          <div style={{ textAlign: 'center' }}>
            <img 
              src={selectedPhoto} 
              alt="Incident Detail" 
              style={{ width: '100%', borderRadius: 8, maxHeight: '65vh', objectFit: 'contain', border: '1px solid var(--border)', background: '#0f172a' }} 
              onError={() => {
                if (!selectedPhoto.startsWith('http://localhost:8080')) {
                  setSelectedPhoto(`http://localhost:8080${selectedPhoto.startsWith('/') ? '' : '/'}${selectedPhoto}`);
                } else {
                  setPhotoError(true);
                }
              }}
            />
            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <a className="btn btn-secondary btn-sm" href={selectedPhoto} target="_blank" rel="noopener noreferrer">
                🔗 Open Original Image
              </a>
            </div>
          </div>
        ) : (
          <div style={{ padding: 30, textAlign: 'center', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>⚠️</div>
            <p style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>Image Unavailable</p>
            <p style={{ fontSize: 12 }}>The photo file for this report could not be found or loaded.</p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default IncidentReportPage;
