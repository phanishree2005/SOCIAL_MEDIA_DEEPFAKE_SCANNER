import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  LayoutDashboard, Search, BarChart3, Zap, Share2,
  Bell, LogOut, Settings, ShieldAlert, Activity
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { alertsAPI } from '../../api/client';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/scan', icon: Search, label: 'Scan Media' },
  { to: '/history', icon: Activity, label: 'Scan History' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/simulation', icon: Zap, label: 'Simulation' },
  { to: '/social', icon: Share2, label: 'Social Graph' },
  { to: '/alerts', icon: Bell, label: 'Alerts', hasNotif: true },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    alertsAPI.getAlerts(5).then(data => {
      setUnreadCount(data.unread_count || 0);
    }).catch(() => setUnreadCount(3));
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">🛡️</div>
        <div>
          <div className="logo-text">DeepShield</div>
          <div className="logo-badge">AI · v2.0</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <div className="nav-section-label">Core Modules</div>
        {navItems.map(({ to, icon: Icon, label, hasNotif }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon className="icon" />
            {label}
            {hasNotif && unreadCount > 0 && (
              <span className="nav-badge">{unreadCount}</span>
            )}
          </NavLink>
        ))}

        <div className="nav-section-label" style={{ marginTop: '8px' }}>System</div>
        <NavLink to="/models" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <ShieldAlert className="icon" />
          AI Models
        </NavLink>

        <button className="nav-item" style={{ marginTop: '4px' }}>
          <Settings className="icon" />
          Settings
        </button>
      </nav>

      {/* Status Indicators */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '1px', marginBottom: '10px', textTransform: 'uppercase' }}>
          System Status
        </div>
        {[
          { label: 'Image Model', status: 'online' },
          { label: 'Video Model', status: 'online' },
          { label: 'Audio Model', status: 'online' },
          { label: 'Simulation Engine', status: 'online' },
        ].map(({ label, status }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span className={`status-dot status-${status}`} />
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{label}</span>
          </div>
        ))}
      </div>

      {/* User Profile */}
      <div className="sidebar-footer">
        <div className="user-profile">
          <div className="user-avatar">
            {user?.username?.[0]?.toUpperCase() || 'A'}
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div className="user-name" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.username || 'Analyst'}
            </div>
            <div className="user-role">{user?.role || 'Analyst'}</div>
          </div>
          <button
            onClick={handleLogout}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}
            title="Logout"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
