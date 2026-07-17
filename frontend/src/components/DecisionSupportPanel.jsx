import React, { useEffect, useState } from 'react';
import { aiService } from '../services/aiService';
import { IconShield, IconMap } from './Icons';

const DecisionSupportPanel = ({ disasterLat, disasterLng }) => {
  const [support, setSupport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!disasterLat || !disasterLng) return;
    setLoading(true);
    aiService.getDecisionSupport(disasterLat, disasterLng).then(res => {
      setSupport(res);
      setLoading(false);
    });
  }, [disasterLat, disasterLng]);

  if (loading) {
    return (
      <div className="ai-loading-container">
        <span className="ai-loading-spinner"></span>
        <div className="ai-loading-text">
          <span className="ai-loading-title">🧠 Generating decision support matrix...</span>
          <span className="ai-loading-subtitle">AI is calculating optimal rescue routes and shelter capacity.</span>
        </div>
      </div>
    );
  }

  if (!support) return null;

  return (
    <div className="glass-card animate-slide-up" style={{ padding: 20, borderLeft: `4px solid ${support.priority === 'CRITICAL' ? 'var(--severity-critical)' : 'var(--accent-blue)'}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3 style={{ fontSize: 16, margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 18 }}>🧠</span> AI Decision Support
        </h3>
        <span style={{ 
          background: support.priority === 'CRITICAL' ? 'rgba(225, 29, 72, 0.1)' : 'rgba(15, 76, 129, 0.1)', 
          color: support.priority === 'CRITICAL' ? 'var(--severity-critical)' : 'var(--accent-blue)', 
          padding: '4px 10px', borderRadius: 12, fontSize: 11, fontWeight: 700, letterSpacing: 1 
        }}>
          {support.priority} PRIORITY
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
        <div style={{ background: 'var(--bg-panel)', padding: 12, borderRadius: 8 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}><IconMap size={12}/> Nearest Shelter</div>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{support.nearestShelter.name}</div>
          <div style={{ fontSize: 11, color: 'var(--accent-blue)' }}>{support.nearestShelter.distance} • {support.nearestShelter.eta} ETA</div>
        </div>
        <div style={{ background: 'var(--bg-panel)', padding: 12, borderRadius: 8 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>🏥 Nearest Hospital</div>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{support.nearestHospital.name}</div>
          <div style={{ fontSize: 11, color: 'var(--accent-blue)' }}>{support.nearestHospital.distance} • {support.nearestHospital.eta} ETA</div>
        </div>
        <div style={{ background: 'var(--bg-panel)', padding: 12, borderRadius: 8 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}><IconShield size={12}/> Rescue Unit</div>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{support.nearestTeam.name}</div>
          <div style={{ fontSize: 11, color: 'var(--accent-blue)' }}>{support.nearestTeam.distance} • {support.nearestTeam.eta} ETA</div>
        </div>
      </div>

      <h4 style={{ fontSize: 12, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: 10, letterSpacing: 1 }}>Recommended Action Plan</h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {support.actionPlan.map((action, i) => (
          <div key={i} style={{ display: 'flex', gap: 8, fontSize: 13, alignItems: 'flex-start' }}>
            <div style={{ background: 'var(--accent-blue)', color: 'white', width: 18, height: 18, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, flexShrink: 0 }}>{i + 1}</div>
            <div style={{ color: 'var(--text-primary)', paddingTop: 1 }}>{action}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DecisionSupportPanel;
