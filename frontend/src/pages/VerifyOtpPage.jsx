import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import logo from "../assets/logo.png";

const VerifyOtpPage = () => {
  const { verifyOtp } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const phoneNumber = searchParams.get('phone');
  
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timer, setTimer] = useState(60);

  useEffect(() => {
    if (!phoneNumber) {
      toast.error('Phone number missing for OTP verification.');
      navigate('/login');
    }
  }, [phoneNumber, navigate]);

  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!otp || otp.length < 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }
    setLoading(true);
    try {
      await verifyOtp(phoneNumber, otp);
      toast.success('Verification successful');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Verification failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timer > 0) return;
    setResendLoading(true);
    try {
      await authService.resendOtp({ phoneNumber });
      toast.success('OTP resent successfully');
      setTimer(60);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to resend OTP';
      toast.error(msg);
    } finally {
      setResendLoading(false);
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
          <h1 style={{ fontSize: 32, fontWeight: 700, letterSpacing: '0.5px', color: '#0F4C81', marginBottom: 4 }}>Verify OTP</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 30 }}>
            Enter the 6-digit code sent to your email for {phoneNumber}
          </p>
        </div>

        <div className="glass-card" style={{ padding: '36px 32px' }}>
          <form onSubmit={handleVerify}>
            <div className="form-group" style={{ marginBottom: 32 }}>
              <label htmlFor="otp" className="form-label" style={{ textAlign: 'center', width: '100%' }}>Security Code</label>
              <input 
                id="otp" 
                className="form-input" 
                type="text" 
                maxLength={6}
                value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="000000" 
                style={{ textAlign: 'center', fontSize: 24, letterSpacing: 8, padding: '16px' }}
              />
            </div>
            
            <button className="btn btn-primary btn-lg login-btn" type="submit" style={{ width: '100%', justifyContent: 'center', padding: '14px 24px', fontSize: 16, borderRadius: '12px' }} disabled={loading}>
              {loading ? (
                <span style={{ display: 'inline-block', width: 20, height: 20, border: '3px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
              ) : 'Verify Account'}
            </button>
            
            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <button 
                type="button" 
                onClick={handleResend} 
                disabled={timer > 0 || resendLoading}
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  color: (timer > 0 || resendLoading) ? '#94A3B8' : '#0D6EFD', 
                  fontSize: 14, 
                  fontWeight: 600, 
                  cursor: (timer > 0 || resendLoading) ? 'not-allowed' : 'pointer'
                }}
              >
                {resendLoading ? 'Sending...' : timer > 0 ? `Resend Code in ${timer}s` : 'Resend Code'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtpPage;
