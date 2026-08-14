import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { aiService } from '../services/aiService';

const AIEmergencyIntelligenceCard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;
    const fetchIntelligence = async () => {
      setLoading(true);
      const res = await aiService.getEmergencyIntelligence();
      if (isMounted) {
        setData(res);
        setLoading(false);
      }
    };
    fetchIntelligence();
    const interval = setInterval(fetchIntelligence, 45000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const getRiskColor = (level) => {
    switch (level?.toUpperCase()) {
      case 'CRITICAL': return { bg: 'rgba(239, 68, 68, 0.15)', text: '#EF4444', border: '#EF4444' };
      case 'HIGH': return { bg: 'rgba(249, 115, 22, 0.15)', text: '#F97316', border: '#F97316' };
      case 'MEDIUM': return { bg: 'rgba(245, 158, 11, 0.15)', text: '#F59E0B', border: '#F59E0B' };
      case 'LOW': default: return { bg: 'rgba(16, 185, 129, 0.15)', text: '#10B981', border: '#10B981' };
    }
  };

  if (loading && !data) {
    return (
      <div className="glass-card animate-slide-up" style={{ padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="ai-loading-spinner"></span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>Evaluating current disaster conditions...</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Analyzing active incidents, SOS feeds, and resource allocation.</div>
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="glass-card animate-slide-up" style={{ padding: 24 }}>
        <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>
          No sufficient data available for AI Emergency Intelligence analysis.
        </div>
      </div>
    );
  }

  const riskStyle = getRiskColor(data.riskLevel);

  return (
    <div className="glass-card animate-slide-up" style={{ 
      padding: 24, 
      borderLeft: `4px solid ${riskStyle.border}`,
      background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.7), rgba(15, 23, 42, 0.85))'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 24 }}>🧠</span>
            <h2 style={{ fontSize: 18, margin: 0, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>
              AI EMERGENCY INTELLIGENCE
            </h2>
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4, fontWeight: 500 }}>
            AI-Assisted Emergency Decision Support
          </div>
        </div>
        <div style={{ 
          background: riskStyle.bg, 
          color: riskStyle.text, 
          border: `1px solid ${riskStyle.border}`,
          padding: '6px 14px', 
          borderRadius: 20, 
          fontSize: 12, 
          fontWeight: 800, 
          letterSpacing: '0.5px',
          display: 'flex',
          alignItems: 'center',
          gap: 6
        }}>
          <span className="pulse" style={{ width: 8, height: 8, background: riskStyle.text, borderRadius: '50%' }}></span>
          RISK LEVEL: {data.riskLevel || 'LOW'}
        </div>
      </div>

      {/* Grid of Decision Support Data */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 20 }}>
        
        {/* Risk Assessment */}
        <div style={{ background: 'var(--bg-panel)', padding: 16, borderRadius: 12, border: '1px solid rgba(255,255,255,0.06)' }}>
          <h4 style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--accent-blue)', letterSpacing: 1, margin: '0 0 10px 0', fontWeight: 700 }}>
            RISK ASSESSMENT
          </h4>
          <div style={{ fontSize: 13, color: 'var(--text-primary)', marginBottom: 6 }}>
            Risk Level: <strong style={{ color: riskStyle.text }}>{data.riskLevel || 'LOW'}</strong>
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-primary)', marginBottom: 10 }}>
            Risk Score: <strong>{data.riskScore ?? 0} / 100</strong>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>Risk Factors:</div>
          {data.riskFactors && data.riskFactors.length > 0 ? (
            <ul style={{ margin: 0, paddingLeft: 16, fontSize: 12, color: 'var(--text-secondary)' }}>
              {data.riskFactors.slice(0, 3).map((rf, idx) => (
                <li key={idx} style={{ marginBottom: 2 }}>{rf}</li>
              ))}
            </ul>
          ) : (
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>• No critical risk factors identified</div>
          )}
        </div>

        {/* Incident Prioritization */}
        <div style={{ background: 'var(--bg-panel)', padding: 16, borderRadius: 12, border: '1px solid rgba(255,255,255,0.06)' }}>
          <h4 style={{ fontSize: 11, textTransform: 'uppercase', color: '#F97316', letterSpacing: 1, margin: '0 0 10px 0', fontWeight: 700 }}>
            INCIDENT PRIORITIZATION
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Critical:</span>
              <strong style={{ color: '#EF4444' }}>{data.prioritizedIncidents?.filter(i => i.priority === 'CRITICAL')?.length || 0}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>High:</span>
              <strong style={{ color: '#F97316' }}>{data.prioritizedIncidents?.filter(i => i.priority === 'HIGH')?.length || 0}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Medium:</span>
              <strong style={{ color: '#F59E0B' }}>{data.prioritizedIncidents?.filter(i => i.priority === 'MEDIUM')?.length || 0}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Low:</span>
              <strong style={{ color: '#10B981' }}>{data.prioritizedIncidents?.filter(i => i.priority === 'LOW')?.length || 0}</strong>
            </div>
          </div>
        </div>

        {/* Geographic Clusters */}
        <div style={{ background: 'var(--bg-panel)', padding: 16, borderRadius: 12, border: '1px solid rgba(255,255,255,0.06)' }}>
          <h4 style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--accent-teal)', letterSpacing: 1, margin: '0 0 10px 0', fontWeight: 700 }}>
            GEOGRAPHIC CLUSTERS
          </h4>
          <div style={{ fontSize: 13, color: 'var(--text-primary)', marginBottom: 8 }}>
            Clusters Detected: <strong>{data.clusterCount ?? 0}</strong>
          </div>
          {data.clusters && data.clusters.length > 0 ? (
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              <div>Primary Zone: <strong>{data.clusters[0].areaName || 'Sector 1'}</strong></div>
              <div>Reports in Cluster: <strong>{data.clusters[0].reportCount || 0}</strong></div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                Coords: [{data.clusters[0].centerLatitude?.toFixed(4)}, {data.clusters[0].centerLongitude?.toFixed(4)}]
              </div>
            </div>
          ) : (
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>No geographic clusters detected.</div>
          )}
        </div>

        {/* Resource Situation */}
        <div style={{ background: 'var(--bg-panel)', padding: 16, borderRadius: 12, border: '1px solid rgba(255,255,255,0.06)' }}>
          <h4 style={{ fontSize: 11, textTransform: 'uppercase', color: '#8B5CF6', letterSpacing: 1, margin: '0 0 10px 0', fontWeight: 700 }}>
            RESOURCE SITUATION
          </h4>
          {data.resourceRecommendations ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
              <div>Available Teams: <strong style={{ color: 'var(--text-primary)' }}>{data.resourceRecommendations.availableTeams ?? '--'}</strong></div>
              <div>Available Resources: <strong style={{ color: 'var(--text-primary)' }}>{data.resourceRecommendations.availableResources ?? '--'}</strong></div>
              <div>Shelter Capacity: <strong style={{ color: 'var(--text-primary)' }}>{data.resourceRecommendations.shelterCapacity ?? '--'}</strong></div>
            </div>
          ) : (
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Insufficient data</div>
          )}
        </div>
      </div>

      {/* AI Assessment */}
      <div style={{ marginBottom: 20, background: 'rgba(255,255,255,0.03)', padding: 16, borderRadius: 12, border: '1px solid rgba(255,255,255,0.06)' }}>
        <h4 style={{ fontSize: 12, textTransform: 'uppercase', color: 'var(--accent-blue)', letterSpacing: 1, margin: '0 0 8px 0', fontWeight: 700 }}>
          AI ASSESSMENT
        </h4>
        <p style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.6, margin: 0 }}>
          {data.assessment || 'No sufficient data available for narrative assessment.'}
        </p>
      </div>

      {/* AI Recommendations */}
      <div style={{ marginBottom: 20 }}>
        <h4 style={{ fontSize: 12, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: 1, margin: '0 0 12px 0', fontWeight: 700 }}>
          AI RECOMMENDATIONS
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {data.recommendations && data.recommendations.length > 0 ? (
            data.recommendations.map((rec, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, fontSize: 13, alignItems: 'flex-start' }}>
                <span style={{ 
                  background: 'var(--accent-blue)', 
                  color: 'white', 
                  width: 20, 
                  height: 20, 
                  borderRadius: '50%', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontSize: 11, 
                  fontWeight: 700, 
                  flexShrink: 0,
                  marginTop: 2
                }}>
                  {i + 1}
                </span>
                <span style={{ color: 'var(--text-primary)', lineHeight: 1.5 }}>{rec}</span>
              </div>
            ))
          ) : (
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>No recommended actions required at this time.</div>
          )}
        </div>
      </div>

      {/* Human Oversight & Detailed Analysis CTA */}
      <div style={{ 
        padding: '14px 16px', 
        background: 'rgba(239, 68, 68, 0.08)', 
        borderRadius: 12, 
        border: '1px solid rgba(239, 68, 68, 0.2)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 12
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 260 }}>
          <span style={{ fontSize: 20, color: '#EF4444' }}>⚠️</span>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#EF4444', textTransform: 'uppercase', letterSpacing: 0.5 }}>
              HUMAN OVERSIGHT REQUIRED
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              AI recommendations are decision-support suggestions. Final emergency decisions remain with authorized personnel.
            </div>
          </div>
        </div>

        <button 
          onClick={() => navigate('/ai-intelligence')}
          className="btn btn-primary btn-sm"
          style={{ padding: '8px 16px', fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, borderRadius: 8 }}
        >
          View Detailed Analysis →
        </button>
      </div>
    </div>
  );
};

export default AIEmergencyIntelligenceCard;
