import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import api from '../services/axiosInstance';
import { aiService } from '../services/aiService';
import { useAuth } from '../context/AuthContext';
import './AIAssistantPage.css';

const AIEmergencyIntelligencePage = () => {
  const { user } = useAuth();
  const [intel, setIntel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [incidentId, setIncidentId] = useState('');
  const [actionResponse, setActionResponse] = useState('');

  const isAdminOrTeam = ['SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM_COORDINATOR', 'RESCUE_TEAM', 'FIELD_AGENT'].includes(user?.role);

  const loadIntelligence = async () => {
    setLoading(true);
    try {
      const res = await aiService.getEmergencyIntelligence();
      setIntel(res);
    } catch (err) {
      toast.error('Failed to load emergency intelligence analysis');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIntelligence();
  }, []);

  const handleAction = async (actionType) => {
    if (!incidentId) {
      toast.error('Please enter a valid Incident ID');
      return;
    }

    setActionLoading(true);
    setActionResponse('Evaluating emergency intelligence for incident #' + incidentId + '...');

    try {
      let res;
      switch (actionType) {
        case 'summary':
          res = await api.post(`/ai-assistant/incident-summary/${incidentId}`);
          break;
        case 'resources':
          res = await api.post(`/ai-assistant/resource-recommendation/${incidentId}`);
          break;
        case 'evacuation':
          res = await api.post(`/ai-assistant/evacuation-plan/${incidentId}`);
          break;
        case 'sitrep':
          res = await api.post(`/ai-assistant/situation-report/${incidentId}`);
          break;
        default:
          return;
      }
      setActionResponse(res.data);
    } catch (error) {
      toast.error('Failed to execute AI decision support action');
      setActionResponse('Error processing request.');
    } finally {
      setActionLoading(false);
    }
  };

  const getRiskBadgeClass = (level) => {
    switch (level?.toUpperCase()) {
      case 'CRITICAL': return 'bg-danger text-white';
      case 'HIGH': return 'bg-warning text-dark';
      case 'MEDIUM': return 'bg-info text-white';
      default: return 'bg-success text-white';
    }
  };

  return (
    <div className="page-content animate-slide-up" style={{ padding: '24px 32px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h1 style={{ fontSize: 26, margin: 0, fontWeight: 800, color: 'var(--text-primary)' }}>
              🧠 AI Emergency Intelligence
            </h1>
            <span className="badge" style={{ background: 'var(--accent-blue)', color: 'white', fontSize: 11, padding: '4px 10px', borderRadius: 12 }}>
              Decision Support System
            </span>
          </div>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
            AI-Assisted Emergency Decision Support • Real-Time Hazard Assessment
          </p>
        </div>

        <button 
          onClick={loadIntelligence} 
          disabled={loading}
          className="btn btn-outline" 
          style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}
        >
          🔄 Refresh Intelligence
        </button>
      </div>

      {loading ? (
        <div className="glass-card" style={{ padding: 40, textAlign: 'center' }}>
          <div className="ai-loading-container" style={{ justifyContent: 'center' }}>
            <span className="ai-loading-spinner"></span>
            <div className="ai-loading-text">
              <span className="ai-loading-title">Evaluating current disaster conditions...</span>
              <span className="ai-loading-subtitle">Analyzing active incidents, SOS alerts, GPS clusters, and resource readiness.</span>
            </div>
          </div>
        </div>
      ) : !intel ? (
        <div className="glass-card" style={{ padding: 40, textAlign: 'center' }}>
          <p className="text-muted">No sufficient data available to generate AI emergency intelligence.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

          {/* Top Row: Risk Assessment & Data Quality */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
            {/* Risk Assessment Card */}
            <div className="glass-card" style={{ padding: 24, borderLeft: `4px solid ${intel.riskLevel === 'CRITICAL' ? '#EF4444' : intel.riskLevel === 'HIGH' ? '#F97316' : '#10B981'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ fontSize: 15, textTransform: 'uppercase', letterSpacing: 1, margin: 0, color: 'var(--text-secondary)' }}>
                  Risk Assessment
                </h3>
                <span className={`badge ${getRiskBadgeClass(intel.riskLevel)}`} style={{ fontSize: 12, padding: '4px 12px', fontWeight: 800 }}>
                  {intel.riskLevel} RISK
                </span>
              </div>

              <div style={{ display: 'flex', gap: 24, alignItems: 'baseline', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 36, fontWeight: 900, color: 'var(--text-primary)', lineHeight: 1 }}>
                    {intel.riskScore} <span style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 400 }}>/ 100</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Estimated Risk Score</div>
                </div>

                <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: 20 }}>
                  <div style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 600 }}>
                    Active Incidents: {intel.incidentCount}
                  </div>
                  <div style={{ fontSize: 13, color: '#EF4444', fontWeight: 600, marginTop: 2 }}>
                    SOS Requests: {intel.sosCount}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>
                  Contributing Risk Factors
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.6 }}>
                  {intel.riskFactors && intel.riskFactors.map((factor, i) => (
                    <li key={i}>{factor}</li>
                  ))}
                </ul>
              </div>

              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 16, borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                Last Analysis Time: {intel.lastAnalysisTime ? new Date(intel.lastAnalysisTime).toLocaleString() : 'Just now'}
              </div>
            </div>

            {/* AI Narrative & Data Quality Card */}
            <div className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <h3 style={{ fontSize: 15, textTransform: 'uppercase', letterSpacing: 1, margin: 0, color: 'var(--text-secondary)' }}>
                    AI Emergency Assessment
                  </h3>
                  <span style={{ 
                    fontSize: 11, 
                    fontWeight: 700, 
                    padding: '3px 8px', 
                    borderRadius: 8, 
                    background: 'rgba(255,255,255,0.06)', 
                    color: intel.dataQuality === 'GOOD' ? '#10B981' : '#F59E0B' 
                  }}>
                    DATA QUALITY: {intel.dataQuality}
                  </span>
                </div>

                <p style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.7, margin: 0 }}>
                  {intel.assessment}
                </p>
              </div>

              <div style={{ 
                marginTop: 20, 
                padding: 12, 
                background: 'rgba(239, 68, 68, 0.08)', 
                borderRadius: 8, 
                border: '1px solid rgba(239, 68, 68, 0.2)',
                fontSize: 12,
                color: 'var(--text-secondary)'
              }}>
                <strong style={{ color: '#EF4444' }}>⚠ Human Oversight Notice:</strong> AI recommendations are decision-support suggestions. Final operational decisions remain with authorized emergency coordinators.
              </div>
            </div>
          </div>

          {/* Section: Geographic Incident Clustering & Trend Analysis */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
            {/* Geographic Incident Clusters */}
            <div className="glass-card" style={{ padding: 20 }}>
              <h3 style={{ fontSize: 15, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16, color: 'var(--text-secondary)' }}>
                📍 Geographic Incident Clusters
              </h3>
              {intel.clusters && intel.clusters.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {intel.clusters.map(cluster => (
                    <div key={cluster.id} style={{ background: 'var(--bg-panel)', padding: 14, borderRadius: 10, border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>
                          INCIDENT CLUSTER #{cluster.id}
                        </span>
                        <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 10, background: 'rgba(239, 68, 68, 0.15)', color: '#EF4444', fontWeight: 700 }}>
                          {cluster.severity} SEVERITY
                        </span>
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-primary)' }}>
                        <strong>Reports Concentrated:</strong> {cluster.reportCount}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                        <strong>Area / Location:</strong> {cluster.areaName}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace', marginTop: 4 }}>
                        Coordinates: Lat {cluster.centerLat}, Lng {cluster.centerLng}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 13, color: 'var(--text-muted)', padding: '20px 0', textAlign: 'center' }}>
                  No geographic incident clusters detected based on current coordinate data.
                </div>
              )}
            </div>

            {/* Early Warning / Trend Analysis */}
            <div className="glass-card" style={{ padding: 20 }}>
              <h3 style={{ fontSize: 15, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16, color: 'var(--text-secondary)' }}>
                📈 Early Warning & Trend Analysis
              </h3>
              {intel.trendAnalysis ? (
                <div>
                  <div style={{ 
                    padding: 14, 
                    borderRadius: 10, 
                    background: intel.trendAnalysis.status === 'TREND_ALERT' ? 'rgba(249, 115, 22, 0.12)' : 'var(--bg-panel)',
                    border: intel.trendAnalysis.status === 'TREND_ALERT' ? '1px solid rgba(249, 115, 22, 0.3)' : '1px solid var(--border)',
                    marginBottom: 14
                  }}>
                    <div style={{ 
                      fontSize: 13, 
                      fontWeight: 800, 
                      color: intel.trendAnalysis.status === 'TREND_ALERT' ? '#F97316' : 'var(--accent-teal)',
                      marginBottom: 6,
                      letterSpacing: 0.5
                    }}>
                      STATUS: {intel.trendAnalysis.status}
                    </div>
                    <div style={{ fontSize: 14, color: 'var(--text-primary)', lineHeight: 1.5 }}>
                      {intel.trendAnalysis.description}
                    </div>
                  </div>

                  {intel.trendAnalysis.trendFactors && intel.trendAnalysis.trendFactors.length > 0 && (
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>
                        Trend Observations
                      </div>
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.6 }}>
                        {intel.trendAnalysis.trendFactors.map((tf, idx) => (
                          <li key={idx}>{tf}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  Insufficient historical data for reliable trend analysis.
                </div>
              )}
            </div>
          </div>

          {/* Section: Incident Prioritization */}
          <div className="glass-card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 15, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16, color: 'var(--text-secondary)' }}>
              🎯 Active Incident Prioritization
            </h3>

            {intel.prioritizedIncidents && intel.prioritizedIncidents.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {intel.prioritizedIncidents.map((item, i) => (
                  <div key={i} style={{ 
                    background: 'var(--bg-panel)', 
                    padding: 16, 
                    borderRadius: 10, 
                    borderLeft: `4px solid ${item.priority === 'CRITICAL' ? '#EF4444' : item.priority === 'HIGH' ? '#F97316' : '#F59E0B'}`,
                    display: 'flex',
                    justify: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: 12
                  }}>
                    <div style={{ flex: 1, minWidth: 260 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontWeight: 800, fontSize: 14, color: 'var(--text-primary)' }}>{item.title}</span>
                        <span className={`badge ${getRiskBadgeClass(item.priority)}`} style={{ fontSize: 10, padding: '2px 8px' }}>
                          PRIORITY: {item.priority}
                        </span>
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 6, lineHeight: 1.5 }}>
                        <strong>Reason:</strong> {item.reason}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                        Location: {item.location}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ fontSize: 13, color: 'var(--text-muted)', padding: '16px 0', textAlign: 'center' }}>
                No active incidents available for prioritization.
              </div>
            )}
          </div>

          {/* Section: Resource Recommendations */}
          <div className="glass-card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 15, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16, color: 'var(--text-secondary)' }}>
              📦 Resource & Rescue Recommendations
            </h3>

            {intel.resourceRecommendations && intel.resourceRecommendations.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
                {intel.resourceRecommendations.map((rec, idx) => (
                  <div key={idx} style={{ background: 'var(--bg-panel)', padding: 14, borderRadius: 10, border: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent-blue)', letterSpacing: 0.5 }}>
                        {rec.resourceType}
                      </span>
                      <span style={{ fontSize: 11, color: rec.status === 'AVAILABLE' ? '#10B981' : '#F59E0B', fontWeight: 600 }}>
                        {rec.status}
                      </span>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
                      {rec.name}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      {rec.recommendedAction}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                No resource recommendations available based on current data.
              </div>
            )}

            <div style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic', marginTop: 16, textAlign: 'right' }}>
              * Final operational dispatch decision remains with the emergency coordinator.
            </div>
          </div>

          {/* Section: Operational Intelligence Tools (EOC Coordinators) */}
          {isAdminOrTeam && (
            <div className="glass-card" style={{ padding: 20 }}>
              <h3 style={{ fontSize: 15, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16, color: 'var(--text-secondary)' }}>
                🛠️ Incident Intelligence Analysis Tools
              </h3>

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 16 }}>
                <input 
                  type="number" 
                  placeholder="Enter Incident ID" 
                  value={incidentId} 
                  onChange={e => setIncidentId(e.target.value)}
                  style={{ 
                    padding: '10px 14px', 
                    borderRadius: 8, 
                    border: '1px solid var(--border)', 
                    background: 'var(--bg-panel)', 
                    color: 'var(--text-primary)',
                    width: 200 
                  }}
                />
                <button className="btn btn-primary btn-sm" onClick={() => handleAction('summary')} disabled={actionLoading}>
                  Incident Summary
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => handleAction('resources')} disabled={actionLoading}>
                  Resource Recommendations
                </button>
                <button className="btn btn-outline btn-sm" onClick={() => handleAction('evacuation')} disabled={actionLoading}>
                  Evacuation Plan
                </button>
                <button className="btn btn-primary btn-sm" onClick={() => handleAction('sitrep')} disabled={actionLoading}>
                  Situation Report (SitRep)
                </button>
              </div>

              {actionResponse && (
                <div style={{ background: 'var(--bg-panel)', padding: 16, borderRadius: 10, border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <h4 style={{ fontSize: 13, margin: 0, color: 'var(--text-primary)' }}>Generated Intelligence Output</h4>
                    <button className="btn btn-ghost btn-sm" onClick={() => setActionResponse('')}>Clear</button>
                  </div>
                  <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', fontSize: 13, color: 'var(--text-secondary)', margin: 0 }}>
                    {actionResponse}
                  </pre>
                </div>
              )}
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default AIEmergencyIntelligencePage;
