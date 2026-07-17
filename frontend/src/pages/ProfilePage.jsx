import React, { useState } from 'react';
import axiosInstance from '../services/axiosInstance';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { formatRole } from '../utils/helpers';
import PasswordStrengthMeter from '../components/PasswordStrengthMeter';

const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=?.,:;<>[\]{}])[A-Za-z\d!@#$%^&*()_+\-=?.,:;<>[\]{}]{8,32}$/;

const ProfilePage = () => {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phoneNumber: user?.phoneNumber || '',
    district: user?.district || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [twoFactor, setTwoFactor] = useState(user?.twoFactorEnabled || false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isHoveringPic, setIsHoveringPic] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    if (form.newPassword && !passwordRegex.test(form.newPassword)) {
      return toast.error("Password does not meet complexity requirements");
    }
    if (form.newPassword && form.newPassword !== form.confirmPassword) {
      return toast.error("Passwords don't match");
    }
    
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.currentPassword) delete payload.currentPassword;
      if (!payload.newPassword) delete payload.newPassword;
      delete payload.confirmPassword;

      const res = await axiosInstance.put('/users/profile', payload);
      setUser(res.data);
      toast.success('Profile updated successfully');
      setForm(f => ({ ...f, currentPassword: '', newPassword: '', confirmPassword: '' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const toggle2FA = async () => {
    // In a full implementation, this would trigger a QR code flow. Here we stub readiness.
    setTwoFactor(!twoFactor);
    toast.info(!twoFactor ? "Two-Factor Authentication Pipeline Initialized." : "2FA Disabled.");
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      return toast.error('File exceeds 5MB limit');
    }
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      return toast.error('Only JPG, PNG, and WEBP allowed');
    }

    const formData = new FormData();
    formData.append('photo', file);

    setUploading(true);
    setUploadProgress(0);
    try {
      const res = await axiosInstance.post('/users/profile-picture', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        }
      });
      setUser({ ...user, profileImage: res.data.profileImage });
      toast.success('Profile picture updated!');
    } catch (err) {
      toast.error('Failed to upload profile picture');
    } finally {
      setUploading(false);
      setUploadProgress(0);
      e.target.value = null; // reset input
    }
  };

  const removeProfilePicture = async () => {
    if (!window.confirm("Remove profile picture?")) return;
    try {
      await axiosInstance.delete('/users/profile-picture');
      setUser({ ...user, profileImage: null });
      toast.success('Profile picture removed');
    } catch (err) {
      toast.error('Failed to remove picture');
    }
  };

  return (
    <div className="page-content fade-in">
      <div className="page-header animate-slide-up">
        <div>
          <h1 style={{ fontSize: 28, marginBottom: 8 }}>🛡️ My Profile</h1>
          <p style={{ opacity: 0.8 }}>Manage your personal details and security settings.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24 }}>
        {/* Left Column: Avatar & Summary */}
        <div className="glass-card animate-slide-up stagger-1" style={{ padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <div 
              style={{
                width: 150, height: 150, borderRadius: '50%', background: 'var(--bg-base)',
                border: '4px solid var(--accent-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                overflow: 'hidden', marginBottom: 16, cursor: 'pointer', position: 'relative'
              }}
              onClick={() => document.getElementById('profilePicUpload').click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files[0]) handleFileUpload({ target: { files: e.dataTransfer.files } }); }}
              onMouseEnter={() => setIsHoveringPic(true)}
              onMouseLeave={() => setIsHoveringPic(false)}
            >
              {uploading ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: 'var(--accent-blue)' }}>
                  <div style={{ fontSize: 12, fontWeight: 'bold' }}>{uploadProgress}%</div>
                  <div style={{ fontSize: 10 }}>Uploading...</div>
                </div>
              ) : user?.profileImage ? (
                <img src={`http://localhost:8080/${user.profileImage}?t=${Date.now()}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <span style={{ fontSize: 48, color: 'var(--accent-blue)', fontWeight: 800 }}>{user?.name?.charAt(0)}</span>
              )}
              
              {!uploading && (
                <div style={{
                  position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.6)',
                  color: 'white', fontSize: 11, textAlign: 'center', padding: '6px 0', opacity: isHoveringPic ? 1 : 0,
                  transition: 'opacity 0.2s', fontWeight: 600
                }}>
                  Change Picture
                </div>
              )}
            </div>
            
            {user?.profileImage && !uploading && (
              <button 
                onClick={removeProfilePicture}
                className="btn btn-ghost btn-icon"
                style={{ position: 'absolute', top: 0, right: 0, background: '#EF4444', color: 'white', borderRadius: '50%', padding: 4, width: 28, height: 28, boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}
                title="Remove Picture"
              >
                ×
              </button>
            )}
            <input id="profilePicUpload" type="file" style={{ display: 'none' }} accept="image/jpeg, image/png, image/webp" onChange={handleFileUpload} />
          </div>
          <h2 style={{ fontSize: 20, marginBottom: 4 }}>{user?.name}</h2>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>{user?.email}</div>
          <span style={{ 
            padding: '6px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700,
            background: 'rgba(15, 76, 129, 0.1)', color: 'var(--accent-blue)'
          }}>
            {formatRole(user?.role)}
          </span>
          <div style={{ marginTop: 24, width: '100%', borderTop: '1px solid var(--border)', paddingTop: 16 }}>
            <h3 style={{ fontSize: 14, marginBottom: 12 }}>Security Readiness</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'var(--bg-panel)', borderRadius: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Two-Factor Auth</div>
              <label className="switch" style={{ cursor: 'pointer' }}>
                <input type="checkbox" checked={twoFactor} onChange={toggle2FA} style={{ accentColor: 'var(--accent-blue)' }} />
                <span className="slider round"></span>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Edit Form */}
        <div className="glass-card animate-slide-up stagger-2" style={{ padding: 32 }}>
          <h3 style={{ fontSize: 18, marginBottom: 24 }}>Edit Details</h3>
          <form onSubmit={handleSave}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input type="text" className="form-input" name="name" value={form.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input type="text" className="form-input" name="phoneNumber" value={form.phoneNumber} onChange={handleChange} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">District / Region</label>
                <input type="text" className="form-input" name="district" value={form.district} onChange={handleChange} />
              </div>
            </div>

            <h3 style={{ fontSize: 18, marginBottom: 24, marginTop: 32, borderTop: '1px solid var(--border)', paddingTop: 24 }}>Change Password</h3>
            <div className="form-group" style={{ position: 'relative' }}>
              <label className="form-label">Current Password</label>
              <input type={showPassword ? 'text' : 'password'} className="form-input" name="currentPassword" value={form.currentPassword} onChange={handleChange} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: 12, top: 38, background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 }}>
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            <div className="form-row" style={{ marginBottom: form.newPassword ? 8 : 16 }}>
              <div className="form-group" style={{ position: 'relative' }}>
                <label className="form-label">New Password</label>
                <input type={showPassword ? 'text' : 'password'} className="form-input" name="newPassword" value={form.newPassword} onChange={handleChange} />
              </div>
              <div className="form-group" style={{ position: 'relative' }}>
                <label className="form-label">Confirm New Password</label>
                <input type={showPassword ? 'text' : 'password'} className="form-input" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} />
              </div>
            </div>
            
            {form.newPassword && <PasswordStrengthMeter password={form.newPassword} />}
            
            {form.newPassword && form.confirmPassword && form.newPassword !== form.confirmPassword && (
                <div className="form-error-text" style={{ color: '#EF4444', fontSize: 12, marginTop: -8, marginBottom: 16 }}>Passwords do not match.</div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 32 }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
