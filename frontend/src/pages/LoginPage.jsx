import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import logo from "../assets/logo.png";
import PasswordStrengthMeter from '../components/PasswordStrengthMeter';

const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=?.,:;<>[\]{}])[A-Za-z\d!@#$%^&*()_+\-=?.,:;<>[\]{}]{8,32}$/;

const schema = yup.object({
  email: yup.string().email('Invalid email').required('Email required'),
  password: yup.string().when('mode', {
    is: 'register',
    then: () => yup.string().matches(passwordRegex, 'Password does not meet complexity requirements').required('Password required'),
    otherwise: () => yup.string().required('Password required')
  }),
  confirmPassword: yup.string().when('mode', {
    is: 'register',
    then: () => yup.string().oneOf([yup.ref('password'), null], 'Passwords do not match').required('Confirm Password required'),
    otherwise: () => yup.string()
  }),
  name: yup.string().when('mode', {
    is: 'register',
    then: () => yup.string().required('Name required'),
    otherwise: () => yup.string()
  }),
});

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, watch, formState: { errors }, reset, setValue } = useForm({
    resolver: yupResolver(schema),
    context: { mode },
    defaultValues: { role: 'FIELD_AGENT', email: '', password: '', confirmPassword: '', name: '', phoneNumber: '' }
  });

  const currentPassword = watch('password', '');

  const handleModeChange = (newMode) => {
    setMode(newMode);
    setValue('mode', newMode);
    reset(formValues => ({ ...formValues, mode: newMode }));
  };

  const onSubmit = async (data) => {
      setLoading(true);
      try {
          if (mode === 'register') {
              await authService.register({ name: data.name, email: data.email, password: data.password, role: data.role, phoneNumber: data.phoneNumber });
              toast.success('Registration successful. Please verify your email.');
              navigate(`/verify-otp?phone=${encodeURIComponent(data.phoneNumber)}`);
          } else {
              await login(data.email, data.password);
              navigate('/dashboard');
          }
      } catch (err) {
          const msg = err.response?.data?.message || 'Login failed';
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
        
        {/* Header Section */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <img
            src={logo}
            alt="DMERMS"
            style={{
              width: 110,
              height: 110,
              objectFit: 'contain',
              marginBottom: 16
            }}
          />
          <h1 style={{ fontSize: 32, fontWeight: 700, letterSpacing: '0.5px', color: '#0F4C81', marginBottom: 4 }}>DMERMS</h1>
          <p style={{ color: '#475569', fontSize: 14, fontWeight: 500, letterSpacing: '0.5px', marginBottom: 0 }}>
            Disaster Management & Emergency Response System
          </p>
        </div>

        {/* Login Card */}
        <div className="glass-card" style={{ padding: '36px 32px' }}>
          
          {/* Mode Switcher */}
          <div style={{ display: 'flex', marginBottom: 28, background: 'rgba(15, 76, 129, 0.05)', borderRadius: '12px', padding: 6 }}>
            {['login', 'register'].map(m => (
              <button key={m} type="button" onClick={() => handleModeChange(m)} className="btn" style={{
                flex: 1, justifyContent: 'center', 
                background: mode === m ? '#FFFFFF' : 'transparent',
                color: mode === m ? '#0D6EFD' : '#475569', 
                fontSize: 14, fontWeight: 600, borderRadius: '8px',
                boxShadow: mode === m ? '0 2px 8px rgba(0,0,0,0.05)' : 'none'
              }}>
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label htmlFor="name" className="form-label">Full Name</label>
                  <input id="name" className={`form-input ${errors.name ? 'error' : ''}`} {...register('name')} placeholder="Authorized Personnel" />
                  {errors.name && <div className="form-error-text">{errors.name.message}</div>}
                </div>
                <div className="form-group">
                  <label htmlFor="role" className="form-label">Clearance Role</label>
                  <select id="role" className={`form-select ${errors.role ? 'error' : ''}`} {...register('role')}>
                    <option value="ADMIN">System Administrator</option>
                    <option value="RESCUE_TEAM_COORDINATOR">Rescue Team Coordinator</option>
                    <option value="FIELD_AGENT">Field Agent</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="phoneNumber" className="form-label">Phone Number</label>
                  <input id="phoneNumber" className={`form-input ${errors.phoneNumber ? 'error' : ''}`} {...register('phoneNumber')} placeholder="+1 (555) 000-0000" />
                </div>
              </>
            )}
            
            <div className="form-group">
              <label htmlFor="email" className="form-label">Government Email</label>
              <input id="email" className={`form-input ${errors.email ? 'error' : ''}`} type="email" {...register('email')} placeholder="agent@dmerms.gov" />
              {errors.email && <div className="form-error-text">{errors.email.message}</div>}
            </div>
            
            <div className="form-group" style={{ marginBottom: mode === 'register' ? 8 : 16, position: 'relative' }}>
              <label htmlFor="password" className="form-label">Secure Password</label>
              <input id="password" className={`form-input ${errors.password ? 'error' : ''}`} type={showPassword ? 'text' : 'password'} {...register('password')} placeholder="••••••••" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: 12, top: 38, background: 'none', border: 'none', cursor: 'pointer', fontSize: 16 }}>
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
              {errors.password && <div className="form-error-text">{errors.password.message}</div>}
            </div>

            {mode === 'register' && (
              <>
                <PasswordStrengthMeter password={currentPassword} />
                <div className="form-group" style={{ marginBottom: 16, position: 'relative' }}>
                  <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
                  <input id="confirmPassword" className={`form-input ${errors.confirmPassword ? 'error' : ''}`} type={showPassword ? 'text' : 'password'} {...register('confirmPassword')} placeholder="••••••••" />
                  {errors.confirmPassword && <div className="form-error-text">{errors.confirmPassword.message}</div>}
                </div>
              </>
            )}

            {mode === 'login' && (
              <div style={{ textAlign: 'right', marginBottom: 24 }}>
                <a 
                  href="/forgot-password" 
                  onClick={(e) => { e.preventDefault(); navigate('/forgot-password'); }} 
                  style={{ fontSize: 13, color: '#0D6EFD', textDecoration: 'none', fontWeight: 500 }}
                >
                  Forgot Password?
                </a>
              </div>
            )}
            
            <button className="btn btn-primary btn-lg login-btn" type="submit" style={{ width: '100%', justifyContent: 'center', padding: '14px 24px', fontSize: 16, borderRadius: '12px' }} disabled={loading}>
              {loading ? (
                <span style={{ display: 'inline-block', width: 20, height: 20, border: '3px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
              ) : mode === 'login' ? 'Access System' : 'Request Access'}
            </button>
          </form>
        </div>

        {/* Footer Info */}
        <div style={{ textAlign: 'center', marginTop: 28, color: '#475569' }}>
          <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4 }}>
            🔒 Secured using JWT Authentication
          </div>
          <div style={{ fontSize: 12, opacity: 0.8 }}>
            Real-time Disaster Coordination Platform
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default LoginPage;
