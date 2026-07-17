import React, { useState } from 'react';
import axiosInstance from '../services/axiosInstance';
import { toast } from 'react-toastify';
import Modal from './Modal';
import { useAuth } from '../context/AuthContext';

const SosFloatingButton = () => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phoneNumber || '',
    emergencyType: 'MEDICAL'
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return toast.error('File size exceeds 10MB limit');
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type) && !file.type.startsWith('image/')) return toast.error('Invalid image type');
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  // Only show floating button for citizens or volunteers, admins have it in their dashboards if needed, 
  // but for safety, anyone can trigger an SOS.
  
  const handleSOS = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const formData = new FormData();
          formData.append('sos', new Blob([JSON.stringify({
            name: form.name || 'Anonymous',
            phone: form.phone || 'Unknown',
            emergencyType: form.emergencyType,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          })], { type: 'application/json' }));
          
          if (photoFile) {
            formData.append('photo', photoFile);
          }

          await axiosInstance.post('/sos', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
          toast.success('🚨 SOS Broadcast Sent Successfully. Help is on the way.');
          setOpen(false);
          setPhotoFile(null);
          setPhotoPreview(null);
        } catch (err) {
          toast.error('Failed to send SOS. Please call emergency services directly.');
        } finally {
          setLoading(false);
        }
      },
      (error) => {
        toast.error('Unable to retrieve your location. GPS required for SOS.');
        setLoading(false);
      }
    );
  };

  return (
    <>
      <button 
        className="pulse"
        onClick={() => setOpen(true)}
        style={{
          position: 'fixed', bottom: 30, right: 30, zIndex: 9999,
          width: 64, height: 64, borderRadius: '50%',
          background: 'linear-gradient(135deg, #EF4444, #B91C1C)',
          color: 'white', border: 'none',
          boxShadow: '0 8px 24px rgba(239, 68, 68, 0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 24, fontWeight: 900, cursor: 'pointer'
        }}
        title="Trigger SOS"
      >
        SOS
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="🚨 EMERGENCY SOS DECLARATION">
        <form onSubmit={handleSOS}>
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: 16, borderRadius: 8, marginBottom: 20, border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            <strong style={{ color: '#EF4444' }}>WARNING:</strong> This will instantly broadcast your exact GPS coordinates to all active Rescue Teams and Command Centers.
          </div>
          
          <div className="form-group">
            <label className="form-label">Emergency Type</label>
            <select className="form-select" value={form.emergencyType} onChange={e => setForm({...form, emergencyType: e.target.value})}>
              <option value="MEDICAL">Medical Emergency</option>
              <option value="FIRE">Fire</option>
              <option value="FLOOD">Trapped in Flood</option>
              <option value="COLLAPSE">Building Collapse</option>
              <option value="CRIME">Security / Crime</option>
              <option value="OTHER">Other Life Threatening</option>
            </select>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Your Name</label>
              <input type="text" className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input type="text" className="form-input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} required />
            </div>
          </div>
          
          <div className="form-group" style={{ marginTop: 16 }}>
            <label className="form-label">📷 Photo Evidence (Optional)</label>
            {!photoPreview ? (
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => document.getElementById('sosCameraUpload').click()}>
                  📷 Take Photo
                </button>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => document.getElementById('sosGalleryUpload').click()}>
                  📁 Browse
                </button>
                <input id="sosCameraUpload" type="file" style={{ display: 'none' }} accept="image/*" capture="environment" onChange={handleFileChange} />
                <input id="sosGalleryUpload" type="file" style={{ display: 'none' }} accept="image/jpeg, image/png, image/webp" onChange={handleFileChange} />
              </div>
            ) : (
              <div style={{ position: 'relative', width: '100%', maxWidth: 200, marginTop: 8 }}>
                <img src={photoPreview} alt="Preview" style={{ width: '100%', borderRadius: 8, border: '1px solid var(--border)' }} />
                <button type="button" onClick={() => { setPhotoFile(null); setPhotoPreview(null); }} style={{ position: 'absolute', top: -10, right: -10, background: '#EF4444', color: 'white', border: 'none', borderRadius: '50%', width: 28, height: 28, cursor: 'pointer', fontWeight: 'bold' }}>×</button>
              </div>
            )}
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-danger" disabled={loading} style={{ background: '#EF4444', color: 'white', fontWeight: 800 }}>
              {loading ? 'ACQUIRING GPS...' : 'BROADCAST SOS'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default SosFloatingButton;
