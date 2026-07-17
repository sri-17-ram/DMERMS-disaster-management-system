import React, { useState } from 'react';
import { toast } from 'react-toastify';
import api from '../services/axiosInstance';
import { useAuth } from '../context/AuthContext';
import './AIAssistantPage.css';

const AIAssistantPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState('');
  const [incidentId, setIncidentId] = useState('');
  const [chatMessage, setChatMessage] = useState('');
  
  const isAdminOrTeam = ['SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM'].includes(user?.role);

  const handleAction = async (action) => {
    if (!incidentId && action !== 'chat') {
      toast.error('Please enter an Incident ID');
      return;
    }

    setLoading(true);
    setResponse('Generating response, please wait...');

    try {
      let res;
      switch (action) {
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
        case 'chat':
          if (!chatMessage.trim()) {
             setLoading(false);
             setResponse('');
             return;
          }
          res = await api.post(`/ai-assistant/chat`, { message: chatMessage });
          break;
        default:
          return;
      }
      setResponse(res.data);
      if (action === 'chat') setChatMessage('');
    } catch (error) {
      toast.error('Failed to communicate with AI Assistant');
      setResponse('Error generating response.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(response);
    toast.success('Copied to clipboard!');
  };

  const clearConversation = () => {
    setResponse('');
  };

  return (
    <div className="ai-assistant-container">
      <h2>AI Emergency Assistant</h2>
      <p className="text-muted">Powered by Google Gemini</p>

      {isAdminOrTeam && (
        <div className="ai-actions-panel">
          <div className="input-group">
            <input 
              type="number" 
              placeholder="Incident ID" 
              value={incidentId} 
              onChange={e => setIncidentId(e.target.value)}
            />
          </div>
          <div className="action-buttons">
            <button className="btn btn-primary" onClick={() => handleAction('summary')} disabled={loading}>Incident Summary</button>
            <button className="btn btn-secondary" onClick={() => handleAction('resources')} disabled={loading}>Recommend Resources</button>
            <button className="btn btn-outline" onClick={() => handleAction('evacuation')} disabled={loading}>Evacuation Plan</button>
            <button className="btn btn-primary" onClick={() => handleAction('sitrep')} disabled={loading}>Situation Report</button>
          </div>
        </div>
      )}

      <div className="ai-chat-panel">
        <textarea 
          placeholder="Ask the AI Assistant a question..." 
          value={chatMessage} 
          onChange={e => setChatMessage(e.target.value)}
          rows={3}
        />
        <button className="btn btn-primary" onClick={() => handleAction('chat')} disabled={loading}>Send</button>
      </div>

      <div className="ai-response-panel">
        <div className="response-header">
          <h3>Response</h3>
          <div>
            <button className="btn btn-outline btn-sm" onClick={copyToClipboard} disabled={!response}>Copy</button>
            <button className="btn btn-ghost btn-sm" onClick={clearConversation} disabled={!response}>Clear</button>
          </div>
        </div>
        <div className="response-content">
          {loading ? (
            <div className="ai-loading-container">
              <span className="ai-loading-spinner"></span>
              <div className="ai-loading-text">
                <span className="ai-loading-title">🧠 Generating AI response...</span>
                <span className="ai-loading-subtitle">Please wait while DMERMS analyzes the request.</span>
              </div>
            </div>
          ) : response ? (
            <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>{typeof response === 'object' ? JSON.stringify(response, null, 2) : response}</pre>
          ) : (
            <p className="text-muted">No conversation history.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIAssistantPage;
