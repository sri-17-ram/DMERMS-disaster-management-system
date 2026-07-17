import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useWebSocket } from '../context/WebSocketContext';
import { formatRole } from '../utils/helpers';
import NetworkStatusIndicator from './NetworkStatusIndicator';
import NotificationBell from './NotificationBell';
import SyncStatus from './SyncStatus';
import logo from '../assets/logo.png';
import {
  IconDashboard, IconWave, IconMap, IconShield, IconBox,
  IconSettings, IconBell, IconList, IconFileText, IconLogOut, IconSun, IconMoon, IconUsers
} from './Icons';

import { sidebarConfig } from '../config/sidebarConfig';
import * as Icons from './Icons';

const getIconComponent = (iconName) => {
  const IconComponent = Icons[iconName] || Icons.IconDashboard;
  return <IconComponent size={18} />;
};


const Sidebar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { notifications } = useWebSocket();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };
  const allowed = sidebarConfig.filter(item => item.roles.includes(user?.role));
  
  const unreadCount = notifications.length;

  return (
    <aside style={{
      width: 260,
      background: 'var(--sidebar-bg)',
      borderRight: '1px solid var(--glass-border)',
      display: 'flex', flexDirection: 'column',
      minHeight: '100vh', position: 'sticky', top: 0,
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      boxShadow: 'var(--shadow-card)',
      transition: 'background 0.3s ease, border-color 0.3s ease',
      zIndex: 50
    }}>
      {/* Brand */}
      <div style={{ padding: '24px 20px', borderBottom: '1px solid var(--border)' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 16
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14
            }}
          >
            <img
              src={logo}
              alt="DMERMS"
              style={{
                width: 54,
                height: 54,
                objectFit: 'contain',
                borderRadius: 12
              }}
            />

            <div>
              <div
                style={{
                  fontFamily: 'var(--font-ui)',
                  fontWeight: 800,
                  fontSize: 20,
                  letterSpacing: '0.5px',
                  color: 'var(--sidebar-text)',
                  lineHeight: 1.1
                }}
              >
                DMERMS
              </div>

              <div
                style={{
                  fontSize: 11,
                  color: 'var(--text-muted)',
                  fontWeight: 600,
                  letterSpacing: '1px',
                  textTransform: 'uppercase'
                }}
              >
                Disaster Management
              </div>
            </div>
          </div>

          <NotificationBell />
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-panel)',
            padding: '6px 12px',
            borderRadius: 'var(--radius-sm)'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <NetworkStatusIndicator />
            <SyncStatus />
          </div>

          <button
            onClick={toggleTheme}
            className="btn btn-ghost btn-icon"
            style={{
              padding: '4px',
              color: 'var(--text-secondary)'
            }}
          >
            {theme === 'light' ? <IconMoon size={16} /> : <IconSun size={16} />}
          </button>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: 6, overflowY: 'auto' }}>
        {allowed.map(item => (
          <NavLink key={item.path} to={item.path} style={({ isActive }) => ({
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '12px 16px', borderRadius: 'var(--radius-md)',
            fontSize: 14, fontWeight: 500, transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            background: isActive ? 'var(--sidebar-active-bg)' : 'transparent',
            color: isActive ? 'var(--sidebar-active)' : 'var(--text-secondary)',
            textDecoration: 'none',
          })}>
            <span style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'inherit', transition: 'transform 0.2s'
            }}>
              {getIconComponent(item.icon)}
            </span>
            <span style={{ fontFamily: 'var(--font-ui)', letterSpacing: '0.2px', flex: 1 }}>{item.label}</span>
            {item.path === '/notifications' && unreadCount > 0 && (
                <span style={{ background: '#ff3b30', color: 'white', padding: '2px 6px', borderRadius: 10, fontSize: 11, fontWeight: 'bold' }}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div style={{ padding: '20px', borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'var(--bg-panel)', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            color: 'var(--accent-blue)', fontWeight: 700, fontSize: 14,
            overflow: 'hidden', border: '1px solid var(--border)'
          }}>
            {user?.profileImage ? (
              <img src={`http://localhost:8080/${user.profileImage}?t=${Date.now()}`} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              user?.name?.charAt(0) || 'U'
            )}
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--sidebar-text)', lineHeight: 1.2 }}>{user?.name}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatRole(user?.role)}</div>
          </div>
        </div>
        <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', gap: 8 }} onClick={handleLogout}>
          <IconLogOut size={16} /> Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
