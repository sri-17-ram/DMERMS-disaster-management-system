import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authService } from '../services/authService';
import logo from "../assets/logo.png";
import PasswordStrengthMeter from '../components/PasswordStrengthMeter';

const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=?.,:;<>[\]{}])[A-Za-z\d!@#$%^&*()_+\-=?.,:;<>[\]{}]{8,32}$/;

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const phoneNumber = searchParams.get('phone') || '';
  
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!phoneNumber) {
      toast.error('Phone number missing');
      return;
    }
    if (!otp || otp.length < 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }
    if (!passwordRegex.test(newPassword)) {
      toast.error('Password does not meet complexity requirements');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    setLoading(true);
    try {
      await authService.resetPassword({ phoneNumber, otp, newPassword });
      toast.success('Password reset successful. Please login.');
      navigate('/login');
    } catch (err) {
      const msg = err.response?.data?.message || 'Password reset failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #F4F8FC 0%, #E6F0FA 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Poppins', 'Inter', sans-serif"
    }}>
      <div style={{ width: '100%', maxWidth: 440, padding: '0 20px' }} className="animate-slide-up">
        
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <img
            src={logo}
            alt="DMERMS"
            style={{ width: 110, height: 110, objectFit: 'contain', marginBottom: 16 }}
          />
          <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: '0.5px', color: '#0F4C81', marginBottom: 4 }}>Create New Password</h1>
          <p style={{ color: '#475569', fontSize: 14, fontWeight: 500, letterSpacing: '0.5px', marginBottom: 0 }}>
            Enter OTP and your new password
          </p>
        </div>

        <div className="glass-card" style={{ padding: '36px 32px' }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: 20 }}>
              <label htmlFor="otp" className="form-label" style={{ textAlign: 'center', width: '100%' }}>Security Code</label>
              <input 
                id="otp" 
                className="form-input" 
                type="text" 
                maxLength={6}
                value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="000000" 
                style={{ textAlign: 'center', fontSize: 24, letterSpacing: 8, padding: '12px' }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 8, position: 'relative' }}>
              <label htmlFor="newPassword" className="form-label">New Password</label>
              <input 
                id="newPassword" 
                className="form-input" 
                type={showPassword ? 'text' : 'password'} 
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="••••••••" 
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: 12, top: 38, background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 }}>
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            
            <PasswordStrengthMeter password={newPassword} />

            <div className="form-group" style={{ marginBottom: 32, position: 'relative' }}>
              <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
              <input 
                id="confirmPassword" 
                className="form-input" 
                type={showPassword ? 'text' : 'password'} 
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="••••••••" 
              />
              {newPassword !== confirmPassword && confirmPassword.length > 0 && (
                <div className="form-error-text" style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>Passwords do not match.</div>
              )}
            </div>
            
            <button className="btn btn-primary btn-lg login-btn" type="submit" style={{ width: '100%', justifyContent: 'center', padding: '14px 24px', fontSize: 16, borderRadius: '12px' }} disabled={loading}>
              {loading ? (
                <span style={{ display: 'inline-block', width: 20, height: 20, border: '3px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
              ) : 'Reset Password'}
            </button>
            
            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <a 
                href="/login" 
                onClick={(e) => { e.preventDefault(); navigate('/login'); }}
                style={{ fontSize: 13, color: '#475569', textDecoration: 'none', fontWeight: 500 }}
              >
                Return to Login
              </a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
