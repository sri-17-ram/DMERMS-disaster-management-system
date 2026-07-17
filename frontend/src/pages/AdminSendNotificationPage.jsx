import React, { useState } from 'react';
import { toast } from 'react-toastify';
import api from '../services/axiosInstance';

const AdminSendNotificationPage = () => {
    const [formData, setFormData] = useState({
        audience: 'ALL',
        role: '',
        district: '',
        userId: '',
        title: '',
        body: '',
        type: 'INFO',
        clickAction: ''
    });
    const [loading, setLoading] = useState(false);
    const [previewMode, setPreviewMode] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSend = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/api/v1/admin/notifications/send', formData);
            toast.success('Notification sent successfully!');
            setFormData({ ...formData, title: '', body: '' }); // reset text
            setPreviewMode(false);
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data || 'Failed to send notification');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Send Push Notification</h2>
            
            <div className="card" style={{ padding: '2rem' }}>
                <form onSubmit={handleSend}>
                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label>Audience</label>
                        <select className="form-control" name="audience" value={formData.audience} onChange={handleChange} required>
                            <option value="ALL">All Users (Broadcast)</option>
                            <option value="ROLE">By Role</option>
                            <option value="DISTRICT">By District</option>
                            <option value="USER">Single User (ID)</option>
                        </select>
                    </div>

                    {formData.audience === 'ROLE' && (
                        <div className="form-group" style={{ marginBottom: '1rem' }}>
                            <label>Select Role</label>
                            <select className="form-control" name="role" value={formData.role} onChange={handleChange} required>
                                <option value="">-- Choose Role --</option>
                                <option value="SUPER_ADMIN">Super Admin</option>
                                <option value="ADMIN">Admin</option>
                                <option value="DISTRICT_OFFICER">District Officer</option>
                                <option value="RESCUE_TEAM_COORDINATOR">Coordinator</option>
                                <option value="RESCUE_TEAM">Rescue Team</option>
                                <option value="FIELD_AGENT">Field Agent</option>
                                <option value="VOLUNTEER">Volunteer</option>
                                <option value="CITIZEN">Citizen</option>
                            </select>
                        </div>
                    )}

                    {formData.audience === 'DISTRICT' && (
                        <div className="form-group" style={{ marginBottom: '1rem' }}>
                            <label>District</label>
                            <input type="text" className="form-control" name="district" value={formData.district} onChange={handleChange} required placeholder="e.g. Coimbatore" />
                        </div>
                    )}

                    {formData.audience === 'USER' && (
                        <div className="form-group" style={{ marginBottom: '1rem' }}>
                            <label>User ID</label>
                            <input type="number" className="form-control" name="userId" value={formData.userId} onChange={handleChange} required />
                        </div>
                    )}

                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label>Notification Type (Priority)</label>
                        <select className="form-control" name="type" value={formData.type} onChange={handleChange}>
                            <option value="INFO">Info</option>
                            <option value="WARNING">Warning</option>
                            <option value="EMERGENCY">Emergency (High Priority)</option>
                        </select>
                    </div>

                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label>Title</label>
                        <input type="text" className="form-control" name="title" value={formData.title} onChange={handleChange} required placeholder="Alert Title" maxLength={100} />
                    </div>

                    <div className="form-group" style={{ marginBottom: '1rem' }}>
                        <label>Body</label>
                        <textarea className="form-control" name="body" value={formData.body} onChange={handleChange} required placeholder="Alert Message..." rows="3" maxLength={255}></textarea>
                    </div>
                    
                    <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                        <label>Click Action (Optional URL/Path)</label>
                        <input type="text" className="form-control" name="clickAction" value={formData.clickAction} onChange={handleChange} placeholder="e.g. /dashboard/alerts" />
                    </div>

                    {previewMode && (
                        <div style={{ marginBottom: '1.5rem', padding: '1rem', background: '#f8d7da', border: '1px solid #f5c6cb', borderRadius: '4px', color: '#721c24' }}>
                            <strong>Preview (Android/Web):</strong><br/>
                            <div style={{ marginTop: '0.5rem', display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <img src="/logo192.png" alt="icon" width="40" height="40" />
                                <div>
                                    <div style={{ fontWeight: 'bold' }}>{formData.title || 'No Title'}</div>
                                    <div style={{ fontSize: '0.9em' }}>{formData.body || 'No Body'}</div>
                                </div>
                            </div>
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button type="button" className="btn btn-outline" onClick={() => setPreviewMode(!previewMode)}>
                            {previewMode ? 'Hide Preview' : 'Show Preview'}
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Sending...' : 'Send Notification'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminSendNotificationPage;
