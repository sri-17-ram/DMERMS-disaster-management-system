import React, { useState, useEffect } from 'react';
import axiosInstance from '../services/axiosInstance';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { formatRole } from '../utils/helpers';
import Modal from '../components/Modal';

const UserManagementPage = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  
  const [editModal, setEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const [deleteModal, setDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await axiosInstance.get('/admin/users');
      setUsers(res.data);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      const endpoint = currentStatus ? `/admin/users/${id}/disable` : `/admin/users/${id}/enable`;
      await axiosInstance.put(endpoint);
      toast.success(`User ${currentStatus ? 'disabled' : 'enabled'}`);
      fetchUsers();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleResetPassword = async (id) => {
    if (!window.confirm('Reset password to Default@123?')) return;
    try {
      await axiosInstance.post(`/users/${id}/reset-password`);
      toast.success('Password reset successfully');
    } catch {
      toast.error('Failed to reset password');
    }
  };

  const triggerDelete = (u) => {
    setUserToDelete(u);
    setDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!userToDelete) return;
    setDeleting(true);
    try {
      await axiosInstance.delete(`/admin/users/${userToDelete.userId}`);
      toast.success('User deleted successfully.');
      setDeleteModal(false);
      setUserToDelete(null);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data || err.response?.data?.message || 'Failed to delete user');
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveEdit = async () => {
    try {
      await axiosInstance.put(`/admin/users/${selectedUser.userId}/role`, { 
        role: selectedUser.role
      });
      toast.success('User updated');
      setEditModal(false);
      fetchUsers();
    } catch {
      toast.error('Failed to update user');
    }
  };

  const filteredUsers = users.filter(u => {
    const matchSearch = u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter ? u.role === roleFilter : true;
    const matchDistrict = districtFilter ? u.district === districtFilter : true;
    return matchSearch && matchRole && matchDistrict;
  });

  return (
    <div className="page-content fade-in">
      <div className="page-header animate-slide-up">
        <div>
          <h1 style={{ fontSize: 28, marginBottom: 8 }}>👥 Enterprise Directory</h1>
          <p style={{ opacity: 0.8 }}>Manage access control, roles, and district assignments.</p>
        </div>
      </div>

      <div className="glass-card animate-slide-up stagger-1" style={{ display: 'flex', gap: 16, marginBottom: 24, padding: 16 }}>
        <input 
          type="text" placeholder="Search by name or email..." className="form-input" 
          style={{ flex: 2 }} value={search} onChange={e => setSearch(e.target.value)} 
        />
        <select className="form-select" style={{ flex: 1 }} value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option value="SUPER_ADMIN">Super Admin</option>
          <option value="ADMIN">Admin</option>
          <option value="DISTRICT_OFFICER">District Officer</option>
          <option value="RESCUE_TEAM">Rescue Team</option>
          <option value="SHELTER_MANAGER">Shelter Manager</option>
          <option value="VOLUNTEER">Volunteer</option>
          <option value="CITIZEN">Citizen</option>
        </select>
        <input 
          type="text" placeholder="Filter by District" className="form-input" 
          style={{ flex: 1 }} value={districtFilter} onChange={e => setDistrictFilter(e.target.value)} 
        />
      </div>

      <div className="glass-card animate-slide-up stagger-2" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div> : (
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>District</th>
                <th>Status</th>
                <th>Security</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(u => (
                <tr key={u.userId}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: '50%', background: 'var(--bg-base)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'var(--accent-blue)', fontWeight: 600, fontSize: 12,
                        overflow: 'hidden', border: '1px solid var(--border)', flexShrink: 0
                      }}>
                        {u.profileImage ? (
                          <img src={`http://localhost:8080/${u.profileImage}`} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          u.name?.charAt(0) || 'U'
                        )}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{u.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span style={{ 
                      padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                      background: u.role.includes('ADMIN') ? 'rgba(225, 29, 72, 0.1)' : 'rgba(15, 76, 129, 0.1)',
                      color: u.role.includes('ADMIN') ? '#F43F5E' : 'var(--accent-blue)'
                    }}>
                      {formatRole(u.role)}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{u.district || 'Global'}</td>
                  <td>
                    <span style={{ 
                      padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                      background: u.enabled ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255, 255, 255, 0.1)',
                      color: u.enabled ? '#10B981' : 'var(--text-muted)'
                    }}>
                      {u.enabled ? 'ACTIVE' : 'SUSPENDED'}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontSize: 18 }} title={u.twoFactorEnabled ? '2FA Enabled' : '2FA Disabled'}>
                      {u.twoFactorEnabled ? '🛡️' : '🔓'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => { setSelectedUser(u); setEditModal(true); }}>✏️</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => handleToggleStatus(u.userId, u.enabled)} title={u.enabled ? 'Suspend' : 'Activate'}>
                        {u.enabled ? '🚫' : '✅'}
                      </button>
                      <button className="btn btn-warning btn-sm" onClick={() => handleResetPassword(u.userId)} title="Reset Password">🔑</button>
                      {(user.role === 'SUPER_ADMIN' || user.role === 'ADMIN') && (
                        <button className="btn btn-danger btn-sm" onClick={() => triggerDelete(u)} title="Delete" style={{ background: '#dc3545', color: '#fff', border: 'none' }}>🗑️</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr><td colSpan={6}><div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>No users found matching your criteria.</div></td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={editModal} onClose={() => setEditModal(false)} title="✏️ Edit User Permissions">
        {selectedUser && (
          <>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-select" value={selectedUser.role} onChange={e => setSelectedUser({...selectedUser, role: e.target.value})}>
                <option value="SUPER_ADMIN">Super Admin</option>
                <option value="ADMIN">Admin</option>
                <option value="DISTRICT_OFFICER">District Officer</option>
                <option value="RESCUE_TEAM">Rescue Team</option>
                <option value="SHELTER_MANAGER">Shelter Manager</option>
                <option value="VOLUNTEER">Volunteer</option>
                <option value="CITIZEN">Citizen</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">District Assignment</label>
              <input type="text" className="form-input" value={selectedUser.district || ''} onChange={e => setSelectedUser({...selectedUser, district: e.target.value})} placeholder="Leave blank for global access" />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
              <button className="btn btn-secondary" onClick={() => setEditModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSaveEdit}>Save Changes</button>
            </div>
          </>
        )}
      </Modal>
      <Modal open={deleteModal} onClose={() => !deleting && setDeleteModal(false)} title="Delete User?">
        {userToDelete && (
          <div style={{ padding: '10px 0' }}>
            <p style={{ color: '#dc3545', fontWeight: 600, marginBottom: 12 }}>This action is permanent.</p>
            <p style={{ marginBottom: 16 }}>All user data for <strong>{userToDelete.email}</strong> will be deleted.</p>
            <p style={{ marginBottom: 24, fontSize: '0.9em', color: 'var(--text-muted)' }}>This action cannot be undone.</p>
            
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <button className="btn btn-secondary" onClick={() => setDeleteModal(false)} disabled={deleting}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete} disabled={deleting} style={{ background: '#dc3545', color: '#fff' }}>
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
};

export default UserManagementPage;
