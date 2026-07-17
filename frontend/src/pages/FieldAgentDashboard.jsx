import React from 'react';
import { usePolling } from '../hooks/useFetch';
import { dashboardService } from '../services/dashboardService';
import { alertService } from '../services/alertService';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/helpers';
import { useNavigate } from 'react-router-dom';

const FieldAgentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: stats } = usePolling(() => dashboardService.getStats(), 30000);
  const { data: alerts } = usePolling(() => alertService.getHistory(), 30000);

  const recent = (alerts || []).slice(0, 5);

  return (
    <div className="page-content fade-in">
      <div className="page-header">
        <div>
          <h1>🧭 Field Agent Dashboard</h1>
          <p>Welcome, {user?.name} · Stay safe in the field</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/reports')}>📋 Submit Report</button>
      </div>

      {/* Quick stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 24 }}>
        <div className="stat-card critical">
          <div className="stat-icon">🌊</div>
          <div className="stat-value" style={{ color: 'var(--accent-red)' }}>{stats?.activeDisasters ?? '—'}</div>
          <div className="stat-label">Active Disasters</div>
        </div>
        <div className="stat-card warning">
          <div className="stat-icon">🚒</div>
          <div className="stat-value" style={{ color: 'var(--accent-amber)' }}>{stats?.deployedTeams ?? '—'}</div>
          <div className="stat-label">Deployed Teams</div>
        </div>
        <div className="stat-card info">
          <div className="stat-icon">⚙️</div>
          <div className="stat-value" style={{ color: 'var(--accent-blue)' }}>{stats?.ongoingOperations ?? '—'}</div>
          <div className="stat-label">Ongoing Operations</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Latest Alerts */}
        <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: 14, fontWeight: 600 }}>📡 Latest Emergency Alerts</h3>
          </div>
          {recent.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">📡</div><p>No alerts broadcast yet</p></div>
          ) : recent.map(a => (
            <div key={a.id} style={{ padding: '14px 20px', borderBottom: '1px solid rgba(48,54,61,0.4)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span className={`badge badge-${a.severity?.toLowerCase()}`}>{a.severity}</span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatDate(a.sentAt)}</span>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>{a.message}</p>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="glass-card">
          <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 20 }}>⚡ Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/reports')} style={{ justifyContent: 'center' }}>
              📋 Submit Incident Report
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => navigate('/disasters')} style={{ justifyContent: 'center' }}>
              🌊 View Active Disasters
            </button>
            <button className="btn btn-ghost btn-lg" onClick={() => navigate('/operations')} style={{ justifyContent: 'center' }}>
              ⚙️ View Operations
            </button>
          </div>

          <div style={{ marginTop: 24, padding: 16, background: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--accent-amber)' }}>
            <div style={{ fontSize: 12, color: 'var(--accent-amber)', fontWeight: 600, marginBottom: 6 }}>⚠️ FIELD SAFETY REMINDER</div>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              Always report your GPS location when submitting incident reports. Stay in contact with your coordinator. Do not enter high-severity zones without team backup.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FieldAgentDashboard;
