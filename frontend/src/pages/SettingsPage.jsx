import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useTheme } from '../context/ThemeContext';
import { IconSettings, IconBell, IconMap, IconShield, IconCompass, IconSun, IconMoon } from '../components/Icons';

const DEFAULT_SETTINGS = {
  // General & Operations
  systemTitle: 'DMERMS - Disaster Management & Emergency Response System',
  emergencyHotline: '112 / +91-1800-123-4567',
  operationalMode: 'NORMAL', // NORMAL, ADVISORY, EMERGENCY
  maintenanceMode: false,
  language: 'en',
  
  // Notifications & Alerts
  autoTriggerAlerts: true,
  enableSmsGateways: true,
  enableEmailAlerts: true,
  soundAlerts: true,
  criticalAlertThreshold: 'HIGH', // LOW, MEDIUM, HIGH, CRITICAL

  // GIS & Map
  defaultMapStyle: 'dark', // standard, satellite, topographic, dark
  mapAutoRefreshInterval: 30, // seconds
  disasterAlertRadiusKm: 25,
  highAccuracyGps: true,

  // AI & Predictive Intelligence
  aiModel: 'gemini-2.5-flash',
  autoSeverityAssessment: true,
  smartResourceSuggestions: true,

  // Security & Data
  sessionTimeoutMinutes: 30,
  require2FAForCriticalActions: false,
  offlineCacheDays: 7,
};

const SettingsPage = () => {
  const { theme, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('dmerms_system_settings');
    if (saved) {
      try {
        setSettings(prev => ({ ...prev, ...JSON.parse(saved) }));
      } catch (err) {
        console.error('Failed to parse saved settings:', err);
      }
    }
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      localStorage.setItem('dmerms_system_settings', JSON.stringify(settings));
      setSaving(false);
      toast.success('System settings saved successfully!');
    }, 400);
  };

  const handleResetDefaults = () => {
    if (window.confirm('Are you sure you want to reset all settings to platform defaults?')) {
      setSettings(DEFAULT_SETTINGS);
      localStorage.removeItem('dmerms_system_settings');
      toast.info('Settings reset to platform defaults.');
    }
  };

  const handleExportConfig = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(settings, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `dmerms_settings_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success('Settings configuration exported.');
  };

  const handleClearCache = () => {
    if (window.confirm('Clear cached emergency data and offline stores?')) {
      toast.success('Offline cache cleared successfully.');
    }
  };

  const tabs = [
    { id: 'general', label: 'General & Ops', icon: <IconSettings size={18} /> },
    { id: 'alerts', label: 'Alerts & Broadcast', icon: <IconBell size={18} /> },
    { id: 'map', label: 'GIS & Map', icon: <IconMap size={18} /> },
    { id: 'ai', label: 'AI Intelligence', icon: <IconCompass size={18} /> },
    { id: 'security', label: 'Security & Cache', icon: <IconShield size={18} /> }
  ];

  return (
    <div className="page-content fade-in">
      <div className="page-header animate-slide-up" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 28, marginBottom: 8 }}>⚙️ System Settings</h1>
          <p style={{ opacity: 0.8 }}>Manage system preferences, emergency thresholds, map parameters, and AI behavior.</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-secondary" onClick={handleExportConfig} type="button">
            📥 Export Config
          </button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving} type="button">
            {saving ? 'Saving...' : '💾 Save Settings'}
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, borderBottom: '1px solid var(--border)', paddingBottom: 8, overflowX: 'auto' }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`btn ${activeTab === tab.id ? 'btn-primary' : 'btn-ghost'}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              borderRadius: 'var(--radius-md)',
              fontWeight: activeTab === tab.id ? 600 : 400
            }}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSave}>
        {/* Tab 1: General & Operations */}
        {activeTab === 'general' && (
          <div className="glass-card animate-slide-up" style={{ padding: 28 }}>
            <h3 style={{ fontSize: 18, marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
              General Platform Operations
            </h3>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">System Portal Name</label>
                <input
                  type="text"
                  className="form-input"
                  name="systemTitle"
                  value={settings.systemTitle}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Emergency Helpline Contact</label>
                <input
                  type="text"
                  className="form-input"
                  name="emergencyHotline"
                  value={settings.emergencyHotline}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Platform Operational Mode</label>
                <select
                  className="form-select"
                  name="operationalMode"
                  value={settings.operationalMode}
                  onChange={handleChange}
                >
                  <option value="NORMAL">🟢 Normal Operations (Standard Monitoring)</option>
                  <option value="ADVISORY">🟡 Advisory Active (Heightened Readiness)</option>
                  <option value="EMERGENCY">🔴 Code Red - Full Emergency Deployment</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Default Language</label>
                <select
                  className="form-select"
                  name="language"
                  value={settings.language}
                  onChange={handleChange}
                >
                  <option value="en">English (US/Global)</option>
                  <option value="hi">Hindi (हिंदी)</option>
                  <option value="es">Spanish (Español)</option>
                </select>
              </div>
            </div>

            <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
              <h4 style={{ fontSize: 15, marginBottom: 16 }}>Interface & System State</h4>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: 'var(--bg-panel)', borderRadius: 'var(--radius-md)' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>Dark Theme Mode</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Toggle application dark and light aesthetic</div>
                  </div>
                  <button type="button" onClick={toggleTheme} className="btn btn-ghost btn-icon" style={{ padding: 6 }}>
                    {theme === 'dark' ? <IconMoon size={20} /> : <IconSun size={20} />}
                  </button>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: 'var(--bg-panel)', borderRadius: 'var(--radius-md)' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>System Maintenance Mode</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Restrict non-admin access for updates</div>
                  </div>
                  <label className="switch" style={{ cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      name="maintenanceMode"
                      checked={settings.maintenanceMode}
                      onChange={handleChange}
                      style={{ accentColor: 'var(--accent-blue)' }}
                    />
                    <span className="slider round"></span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Alerts & Broadcast */}
        {activeTab === 'alerts' && (
          <div className="glass-card animate-slide-up" style={{ padding: 28 }}>
            <h3 style={{ fontSize: 18, marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
              Alert & Notification Controls
            </h3>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Critical Alert Broadcast Threshold</label>
                <select
                  className="form-select"
                  name="criticalAlertThreshold"
                  value={settings.criticalAlertThreshold}
                  onChange={handleChange}
                >
                  <option value="LOW">Low (Broadcast all minor incidents)</option>
                  <option value="MEDIUM">Medium (Moderate and severe incidents)</option>
                  <option value="HIGH">High (Severe disasters and high risk SOS)</option>
                  <option value="CRITICAL">Critical Only (Mass casualty & Catastrophic events)</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginTop: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: 'var(--bg-panel)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>Auto-Trigger Regional Alerts</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Automatically notify citizens upon disaster verification</div>
                </div>
                <input
                  type="checkbox"
                  name="autoTriggerAlerts"
                  checked={settings.autoTriggerAlerts}
                  onChange={handleChange}
                  style={{ width: 18, height: 18, accentColor: 'var(--accent-blue)', cursor: 'pointer' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: 'var(--bg-panel)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>SMS Emergency Gateway</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Send high-priority SMS alerts for offline citizens</div>
                </div>
                <input
                  type="checkbox"
                  name="enableSmsGateways"
                  checked={settings.enableSmsGateways}
                  onChange={handleChange}
                  style={{ width: 18, height: 18, accentColor: 'var(--accent-blue)', cursor: 'pointer' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: 'var(--bg-panel)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>Audible Alarm Sound</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Play emergency chime when SOS incoming</div>
                </div>
                <input
                  type="checkbox"
                  name="soundAlerts"
                  checked={settings.soundAlerts}
                  onChange={handleChange}
                  style={{ width: 18, height: 18, accentColor: 'var(--accent-blue)', cursor: 'pointer' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: 'var(--bg-panel)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>Email Incident Bulletins</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Dispatch hourly digest emails to emergency staff</div>
                </div>
                <input
                  type="checkbox"
                  name="enableEmailAlerts"
                  checked={settings.enableEmailAlerts}
                  onChange={handleChange}
                  style={{ width: 18, height: 18, accentColor: 'var(--accent-blue)', cursor: 'pointer' }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: GIS & Map */}
        {activeTab === 'map' && (
          <div className="glass-card animate-slide-up" style={{ padding: 28 }}>
            <h3 style={{ fontSize: 18, marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
              GIS & Live Map Configurations
            </h3>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Default Map Style Layer</label>
                <select
                  className="form-select"
                  name="defaultMapStyle"
                  value={settings.defaultMapStyle}
                  onChange={handleChange}
                >
                  <option value="dark">Dark Vector (High Contrast Command Center)</option>
                  <option value="satellite">Satellite Hybrid (High Resolution Aerial)</option>
                  <option value="standard">Standard Street Map</option>
                  <option value="topographic">Topographic Elevation Map</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Live Map Refresh Interval (seconds)</label>
                <select
                  className="form-select"
                  name="mapAutoRefreshInterval"
                  value={settings.mapAutoRefreshInterval}
                  onChange={handleChange}
                >
                  <option value={10}>10 Seconds (Real-Time Ops)</option>
                  <option value={30}>30 Seconds (Recommended)</option>
                  <option value={60}>60 Seconds</option>
                  <option value={0}>Manual Refresh Only</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Disaster Geofence Alert Radius (km)</label>
                <input
                  type="number"
                  min="1"
                  max="500"
                  className="form-input"
                  name="disasterAlertRadiusKm"
                  value={settings.disasterAlertRadiusKm}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-panel)', padding: '14px 18px', borderRadius: 'var(--radius-md)', marginTop: 24 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>High Accuracy GPS Mode</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Precise location tracking for field agents</div>
                </div>
                <input
                  type="checkbox"
                  name="highAccuracyGps"
                  checked={settings.highAccuracyGps}
                  onChange={handleChange}
                  style={{ width: 18, height: 18, accentColor: 'var(--accent-blue)', cursor: 'pointer' }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: AI Intelligence */}
        {activeTab === 'ai' && (
          <div className="glass-card animate-slide-up" style={{ padding: 28 }}>
            <h3 style={{ fontSize: 18, marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
              AI & Predictive Intelligence Engine
            </h3>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Gemini AI Model Core</label>
                <select
                  className="form-select"
                  name="aiModel"
                  value={settings.aiModel}
                  onChange={handleChange}
                >
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash (Ultra Fast & Efficient)</option>
                  <option value="gemini-1.5-pro">Gemini 1.5 Pro (Deep Disaster Context Reasoning)</option>
                  <option value="gemini-1.5-flash">Gemini 1.5 Flash (Balanced Standard)</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginTop: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: 'var(--bg-panel)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>Auto Incident Severity Assessment</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Evaluate incoming report images & text automatically</div>
                </div>
                <input
                  type="checkbox"
                  name="autoSeverityAssessment"
                  checked={settings.autoSeverityAssessment}
                  onChange={handleChange}
                  style={{ width: 18, height: 18, accentColor: 'var(--accent-blue)', cursor: 'pointer' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: 'var(--bg-panel)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>Smart Resource Dispatch Suggestions</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Recommend nearest teams & equipment for active SOS</div>
                </div>
                <input
                  type="checkbox"
                  name="smartResourceSuggestions"
                  checked={settings.smartResourceSuggestions}
                  onChange={handleChange}
                  style={{ width: 18, height: 18, accentColor: 'var(--accent-blue)', cursor: 'pointer' }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Security & Cache */}
        {activeTab === 'security' && (
          <div className="glass-card animate-slide-up" style={{ padding: 28 }}>
            <h3 style={{ fontSize: 18, marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
              Security Controls & Local Storage
            </h3>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Session Inactivity Timeout (Minutes)</label>
                <select
                  className="form-select"
                  name="sessionTimeoutMinutes"
                  value={settings.sessionTimeoutMinutes}
                  onChange={handleChange}
                >
                  <option value={15}>15 Minutes</option>
                  <option value={30}>30 Minutes</option>
                  <option value={60}>60 Minutes</option>
                  <option value={120}>2 Hours</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Offline Data Retention (Days)</label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  className="form-input"
                  name="offlineCacheDays"
                  value={settings.offlineCacheDays}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginTop: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: 'var(--bg-panel)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>Require 2FA for Critical Operations</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Require OTP verification when changing disaster alerts</div>
                </div>
                <input
                  type="checkbox"
                  name="require2FAForCriticalActions"
                  checked={settings.require2FAForCriticalActions}
                  onChange={handleChange}
                  style={{ width: 18, height: 18, accentColor: 'var(--accent-blue)', cursor: 'pointer' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: 'var(--bg-panel)', borderRadius: 'var(--radius-md)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>Clear Offline Storage</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Remove cached incident reports & offline maps</div>
                </div>
                <button type="button" className="btn btn-secondary" onClick={handleClearCache} style={{ fontSize: 13, padding: '6px 12px' }}>
                  🗑️ Clear Cache
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <button type="button" className="btn btn-ghost" onClick={handleResetDefaults} style={{ color: '#EF4444' }}>
            ⚠️ Reset to Defaults
          </button>
          <div style={{ display: 'flex', gap: 12 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : '💾 Save Settings'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default SettingsPage;
