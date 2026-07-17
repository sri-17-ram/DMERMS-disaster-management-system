import React, { useState, useEffect } from 'react';
import axiosInstance from '../services/axiosInstance';
import { toast } from 'react-toastify';
import { formatDate } from '../utils/helpers';
import Skeleton from 'react-loading-skeleton';

const AuditPage = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        userId: '',
        entityType: '',
        from: '',
        to: ''
    });

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (filters.userId) params.append('userId', filters.userId);
            if (filters.entityType) params.append('entityType', filters.entityType);
            if (filters.from) params.append('from', new Date(filters.from).toISOString());
            if (filters.to) params.append('to', new Date(filters.to).toISOString());
            
            const res = await axiosInstance.get(`/audit?${params.toString()}`);
            setLogs(res.data);
        } catch (err) {
            toast.error('Failed to load audit logs');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filters]);

    const handleChange = (e) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleExport = async () => {
        try {
            const res = await axiosInstance.get('/audit/export-csv', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'audit_logs.csv');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            toast.success('CSV exported successfully');
        } catch (err) {
            toast.error('Failed to export CSV');
        }
    };

    return (
        <div className="page-content fade-in">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1>📋 Audit Trail</h1>
                    <p>Track all critical system actions</p>
                </div>
                <button className="btn btn-primary" onClick={handleExport}>📄 Export CSV</button>
            </div>

            <div className="glass-card" style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', gap: 16 }}>
                    <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                        <label className="form-label">User ID</label>
                        <input className="form-input" type="number" name="userId" value={filters.userId} onChange={handleChange} placeholder="Filter by User ID" />
                    </div>
                    <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                        <label className="form-label">Entity Type</label>
                        <select className="form-select" name="entityType" value={filters.entityType} onChange={handleChange}>
                            <option value="">All</option>
                            <option value="DISASTER">Disaster</option>
                            <option value="RESCUE_TEAM">Rescue Team</option>
                            <option value="RESOURCE">Resource</option>
                            <option value="RESCUE_OPERATION">Operation</option>
                            <option value="INCIDENT_REPORT">Incident</option>
                            <option value="ALERT">Alert</option>
                        </select>
                    </div>
                    <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                        <label className="form-label">From</label>
                        <input className="form-input" type="datetime-local" name="from" value={filters.from} onChange={handleChange} />
                    </div>
                    <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                        <label className="form-label">To</label>
                        <input className="form-input" type="datetime-local" name="to" value={filters.to} onChange={handleChange} />
                    </div>
                </div>
            </div>

            <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                {loading ? <div style={{ padding: 40 }}><Skeleton count={5} height={40} /></div> : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Timestamp</th>
                                <th>User</th>
                                <th>Action</th>
                                <th>Entity Type</th>
                                <th>Entity ID</th>
                                <th>Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.map(log => (
                                <tr key={log.id}>
                                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{formatDate(log.timestamp)}</td>
                                    <td style={{ fontSize: 13, fontWeight: 500 }}>{log.performedBy ? log.performedBy.name : 'System'}</td>
                                    <td><span className="badge badge-info">{log.action}</span></td>
                                    <td style={{ fontSize: 13 }}>{log.entityType}</td>
                                    <td style={{ fontSize: 13, fontFamily: 'monospace' }}>#{log.entityId}</td>
                                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{log.details}</td>
                                </tr>
                            ))}
                            {logs.length === 0 && (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                                        No audit logs found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default AuditPage;
