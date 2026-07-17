import React, { useState, useEffect } from 'react';
import axiosInstance from '../services/axiosInstance';
import { toast } from 'react-toastify';
import { useLocation } from 'react-router-dom';
import { StatusBadge } from '../components/Badges';

const InfrastructurePage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  
  // Determine if we should show shelters or hospitals by default based on route
  const defaultFilter = location.pathname.includes('hospital') ? 'HOSPITAL' : location.pathname.includes('shelter') ? 'SHELTER' : 'ALL';
  const [typeFilter, setTypeFilter] = useState(defaultFilter);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axiosInstance.get('/infrastructure');
        // Handle axiosInstance unpacking or raw response
        const items = res.data?.data || res.data || [];
        setData(items);
      } catch (err) {
        toast.error('Failed to load infrastructure data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredData = data.filter(item => typeFilter === 'ALL' || item.type === typeFilter);

  return (
    <div className="page-content fade-in">
      <div className="page-header animate-slide-up">
        <div>
          <h1 style={{ fontSize: 28, marginBottom: 8 }}>
            {typeFilter === 'HOSPITAL' ? '🏥 Hospitals' : typeFilter === 'SHELTER' ? '🏠 Shelters' : '🏗️ Infrastructure'}
          </h1>
          <p style={{ opacity: 0.8 }}>Manage and track regional facilities and capacities.</p>
        </div>
      </div>

      <div className="filter-bar animate-slide-up stagger-1">
        {['ALL', 'HOSPITAL', 'SHELTER'].map(t => (
          <button 
            key={t} 
            className={`btn ${typeFilter === t ? 'btn-primary' : 'btn-ghost'} btn-sm`} 
            onClick={() => setTypeFilter(t)}
          >
            {t === 'ALL' ? 'All Facilities' : t === 'HOSPITAL' ? 'Hospitals' : 'Shelters'}
          </button>
        ))}
      </div>

      <div className="glass-card animate-slide-up stagger-2" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Capacity</th>
                <th>Location</th>
                <th>Status</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map(item => (
                <tr key={item.id}>
                  <td style={{ fontWeight: 600 }}>{item.name}</td>
                  <td>
                    <span className="badge badge-field" style={{ fontSize: 11 }}>
                      {item.type}
                    </span>
                  </td>
                  <td>{item.capacity} people</td>
                  <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    📍 {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
                  </td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                  <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    {item.description}
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="empty-state">
                      <div className="empty-icon">🏗️</div>
                      <p>No facilities found</p>
                    </div>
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

export default InfrastructurePage;
