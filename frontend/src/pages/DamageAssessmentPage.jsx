import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../services/axiosInstance';
import { useAuth } from '../context/AuthContext';
import './DamageAssessmentPage.css';

const DamageAssessmentPage = () => {
  const { user } = useAuth();
  const [assessments, setAssessments] = useState([]);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [disasterId, setDisasterId] = useState('');

  const canUpload = ['SUPER_ADMIN', 'ADMIN', 'DISTRICT_OFFICER', 'RESCUE_TEAM'].includes(user?.role);

  useEffect(() => {
    fetchAssessments();
  }, []);

  const fetchAssessments = async () => {
    try {
      const res = await api.get('/ai/damage-assessment');
      setAssessments(res.data);
    } catch (err) {
      toast.error('Failed to load assessments');
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select an image first.');
      return;
    }
    
    const formData = new FormData();
    formData.append('file', file);
    if (disasterId) {
      formData.append('disasterId', disasterId);
    }

    setLoading(true);
    try {
      await api.post('/ai/damage-assessment', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Analysis complete!');
      setFile(null);
      setPreview(null);
      fetchAssessments();
    } catch (err) {
      toast.error('Failed to analyze image');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/ai/damage-assessment/${id}`);
      toast.success('Assessment deleted');
      fetchAssessments();
    } catch (err) {
      toast.error('Failed to delete assessment');
    }
  };

  return (
    <div className="damage-assessment-container">
      <h2>AI Damage Assessment</h2>
      
      {canUpload && (
        <div className="upload-panel">
          <div className="upload-header">New Assessment</div>
          <div className="upload-form">
            <input 
              type="number" 
              placeholder="Disaster ID (optional)" 
              value={disasterId} 
              onChange={e => setDisasterId(e.target.value)} 
            />
            <input type="file" accept="image/*" onChange={handleFileChange} />
          </div>
          {preview && (
            <div className="preview-container">
              <img src={preview} alt="Preview" />
            </div>
          )}
          <button className="btn btn-primary" onClick={handleUpload} disabled={loading}>
            {loading ? 'Analyzing with Gemini Vision...' : 'Upload & Analyze'}
          </button>
        </div>
      )}

      <div className="assessments-list">
        <h3>Public Assessments</h3>
        {assessments.length === 0 ? (
          <p className="text-muted">No assessments found.</p>
        ) : (
          assessments.map(item => (
            <div key={item.id} className="assessment-card">
              <div className="card-image">
                <img src={`http://localhost:8080${item.imageUrl}`} alt="Damage" />
              </div>
              <div className="card-content">
                <div className="header-row">
                  <h4>Damage Level: <span className={`badge ${item.damageLevel}`}>{item.damageLevel}</span></h4>
                  <span className="confidence">Confidence: {(item.confidence * 100).toFixed(1)}%</span>
                </div>
                <p><strong>Summary:</strong> {item.summary}</p>
                <div className="stats-grid">
                  <div><strong>Affected People:</strong> {item.estimatedAffectedPeople}</div>
                  <div><strong>Damaged Buildings:</strong> {item.estimatedBuildingsDamaged}</div>
                  <div><strong>Road Blockage:</strong> {item.estimatedRoadBlockage ? 'Yes' : 'No'}</div>
                </div>
                <div className="recommendations">
                  <strong>Recommendations:</strong>
                  <ul>
                    {item.recommendations?.map((r, idx) => <li key={idx}>{r}</li>)}
                  </ul>
                </div>
                {['SUPER_ADMIN', 'ADMIN'].includes(user?.role) && (
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item.id)}>Delete</button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DamageAssessmentPage;
