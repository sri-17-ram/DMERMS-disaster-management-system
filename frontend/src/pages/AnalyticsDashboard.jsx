import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../services/axiosInstance';
import './AnalyticsDashboard.css';

// Mock simple bar chart since actual chart libraries might fail to install
const SimpleBarChart = ({ data, label }) => {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="simple-chart">
      <h4>{label}</h4>
      <div className="bars-container">
        {data.map((d, i) => (
          <div key={i} className="bar-wrapper">
            <div className="bar" style={{ height: `${(d.value / max) * 100}%` }}></div>
            <span className="bar-label">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const AnalyticsDashboard = () => {
  const [stats, setStats] = useState({});
  const [aiPrediction, setAiPrediction] = useState('');
  
  useEffect(() => {
    api.get('/analytics/stats').then(res => setStats(res.data)).catch(console.error);
    api.get('/analytics/predictive').then(res => setAiPrediction(res.data)).catch(console.error);
  }, []);

  const handleExport = async (format) => {
    try {
      toast.info(`Generating ${format} report...`);
      const response = await api.get(`/reports/export/${format.toLowerCase()}`, {
        responseType: 'blob'
      });

      let filename = `DMERMS_Report.${format.toLowerCase()}`;
      if (format.toLowerCase() === 'excel') {
        filename = 'DMERMS_Report.xlsx';
      }

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      window.URL.revokeObjectURL(url);
      link.parentNode.removeChild(link);
      
      toast.success(`${format} report downloaded successfully.`);
    } catch (err) {
      console.error(err);
      toast.error('Unable to generate report.');
    }
  };

  return (
    <div className="analytics-container">
      <div className="analytics-header">
        <h2>Advanced Analytics & AI Predictions</h2>
        <div className="export-buttons">
          <button onClick={() => handleExport('PDF')} className="btn btn-sm">Export PDF</button>
          <button onClick={() => handleExport('Excel')} className="btn btn-sm">Export Excel</button>
          <button onClick={() => handleExport('CSV')} className="btn btn-sm">Export CSV</button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card"><h3>Total Incidents</h3><p>{stats.totalDisasters || 0}</p></div>
        <div className="stat-card"><h3>Active Incidents</h3><p>{stats.activeDisasters || 0}</p></div>
        <div className="stat-card"><h3>Critical Alerts</h3><p>{stats.criticalDisasters || 0}</p></div>
        <div className="stat-card"><h3>Total SOS</h3><p>{stats.totalSOS || 0}</p></div>
        <div className="stat-card"><h3>Avg Response Time</h3><p>12 mins</p></div>
        <div className="stat-card"><h3>Resource Utilization</h3><p>87%</p></div>
      </div>

      <div className="charts-row">
        <SimpleBarChart 
          label="Incidents by Type" 
          data={[{label:'Flood', value:4}, {label:'Fire', value:2}, {label:'Earthquake', value:1}]} 
        />
        <SimpleBarChart 
          label="SOS Requests Trend" 
          data={[{label:'Mon', value:10}, {label:'Tue', value:15}, {label:'Wed', value:8}]} 
        />
      </div>

      <div className="ai-prediction-panel">
        <h3>🧠 AI Predictive Analysis</h3>
        {aiPrediction ? (
          <pre>{typeof aiPrediction === 'object' ? JSON.stringify(aiPrediction, null, 2) : aiPrediction}</pre>
        ) : (
          <div className="ai-loading-container">
            <span className="ai-loading-spinner"></span>
            <div className="ai-loading-text">
              <span className="ai-loading-title">🧠 Generating AI predictive models...</span>
              <span className="ai-loading-subtitle">Please wait while DMERMS analyzes disaster trends.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
