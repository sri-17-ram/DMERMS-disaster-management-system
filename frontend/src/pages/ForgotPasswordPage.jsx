import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authService } from '../services/authService';
import logo from "../assets/logo.png";

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!phoneNumber) {
      toast.error('Please enter your phone number');
      return;
    }
    setLoading(true);
    try {
      await authService.forgotPassword({ phoneNumber });
      toast.success('OTP sent successfully');
      navigate(`/reset-password?phone=${encodeURIComponent(phoneNumber)}`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to request OTP';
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
          <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: '0.5px', color: '#0F4C81', marginBottom: 4 }}>Reset Password</h1>
          <p style={{ color: '#475569', fontSize: 14, fontWeight: 500, letterSpacing: '0.5px', marginBottom: 0 }}>
              Enter your registered phone number to receive an Email OTP.
          </p>
        </div>

        <div className="glass-card" style={{ padding: '36px 32px' }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: 24 }}>
              <label htmlFor="phoneNumber" className="form-label">Phone Number</label>
              <input 
                id="phoneNumber" 
                className="form-input" 
                type="text" 
                value={phoneNumber}
                onChange={e => setPhoneNumber(e.target.value)}
                placeholder="+1 (555) 000-0000" 
              />
            </div>
            
            <button className="btn btn-primary btn-lg login-btn" type="submit" style={{ width: '100%', justifyContent: 'center', padding: '14px 24px', fontSize: 16, borderRadius: '12px' }} disabled={loading}>
              {loading ? (
                <span style={{ display: 'inline-block', width: 20, height: 20, border: '3px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
              ) : 'Send Reset Link'}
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

export default ForgotPasswordPage;
