import { useState, useEffect } from 'react';
import { alertsAPI } from '../../api/client';
import { Bell, Trash2, Check, ShieldAlert, AlertTriangle, Info, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

function generateAlerts(n = 15) {
  const titles = [
    'High Confidence Deepfake Detected',
    'Viral Fake Content Alert',
    'Critical: Political Deepfake Spreading',
    'Suspicious Account Activity Detected',
    'Mass Propagation Event Detected',
    'Audio Deepfake Identified',
    'Celebrity Likeness Misuse Alert',
    'Coordinated Disinformation Campaign',
  ];
  const platforms = ['Instagram', 'Twitter/X', 'YouTube', 'TikTok', 'Facebook'];
  const severities = ['critical', 'high', 'medium', 'low'];

  return Array.from({ length: n }, (_, i) => ({
    id: crypto.randomUUID(),
    title: titles[Math.floor(Math.random() * titles.length)],
    message: `Deepfake content detected with ${+(Math.random() * 30 + 65).toFixed(1)}% confidence on ${platforms[Math.floor(Math.random() * platforms.length)]}.`,
    severity: severities[Math.floor(Math.random() * 4)],
    is_read: Math.random() < 0.55,
    platform: platforms[Math.floor(Math.random() * platforms.length)],
    confidence: +(Math.random() * 30 + 65).toFixed(1),
    created_at: new Date(Date.now() - i * 3600000 * Math.random() * 12).toISOString(),
  }));
}

const SeverityIcon = ({ sev }) => {
  if (sev === 'critical') return <ShieldAlert size={16} style={{ color: 'var(--red)' }} />;
  if (sev === 'high') return <AlertTriangle size={16} style={{ color: 'var(--orange)' }} />;
  if (sev === 'medium') return <AlertCircle size={16} style={{ color: 'var(--yellow)' }} />;
  return <Info size={16} style={{ color: 'var(--cyan)' }} />;
};

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    alertsAPI.getAlerts(30)
      .then(d => setAlerts(d.alerts || []))
      .catch(() => setAlerts(generateAlerts(15)))
      .finally(() => setLoading(false));
  }, []);

  const markRead = (id) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, is_read: true } : a));
    toast.success('Alert marked as read.');
  };

  const deleteAlert = (id) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
    toast.success('Alert dismissed.');
  };

  const markAllRead = () => {
    setAlerts(prev => prev.map(a => ({ ...a, is_read: true })));
    toast.success('All alerts marked as read.');
  };

  const filtered = alerts.filter(a => {
    if (filter === 'unread') return !a.is_read;
    if (filter !== 'all') return a.severity === filter;
    return true;
  });

  const unreadCount = alerts.filter(a => !a.is_read).length;

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Bell size={24} />
            Alert Center
            {unreadCount > 0 && (
              <span style={{
                background: 'var(--red)', color: 'white', fontSize: '13px', fontWeight: 700,
                padding: '2px 10px', borderRadius: '100px'
              }}>
                {unreadCount} unread
              </span>
            )}
          </h1>
          <p className="page-subtitle">System notifications and deepfake detection alerts</p>
        </div>
        {unreadCount > 0 && (
          <button className="btn btn-secondary btn-sm" onClick={markAllRead}>
            <Check size={14} />
            Mark All Read
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="tabs" style={{ marginBottom: '20px' }}>
        {[
          { key: 'all', label: '🌐 All' },
          { key: 'unread', label: `📌 Unread (${unreadCount})` },
          { key: 'critical', label: '🔴 Critical' },
          { key: 'high', label: '🟠 High' },
          { key: 'medium', label: '🟡 Medium' },
          { key: 'low', label: '🔵 Low' },
        ].map(({ key, label }) => (
          <button key={key} className={`tab ${filter === key ? 'active' : ''}`} onClick={() => setFilter(key)}>
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px' }}>
          <div className="spinner" style={{ width: '40px', height: '40px', margin: '0 auto 16px' }} />
          <p style={{ color: 'var(--text-secondary)' }}>Loading alerts...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎉</div>
          <h3 style={{ marginBottom: '8px' }}>No alerts</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>All clear in this category.</p>
        </div>
      ) : (
        <div>
          {filtered.map(alert => (
            <div
              key={alert.id}
              className={`alert-card alert-${alert.severity}`}
              style={{ opacity: alert.is_read ? 0.65 : 1 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', flex: 1 }}>
                  <div style={{ marginTop: '2px', flexShrink: 0 }}>
                    <SeverityIcon sev={alert.severity} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <div className="alert-title">{alert.title}</div>
                      {!alert.is_read && (
                        <div style={{
                          width: '6px', height: '6px', borderRadius: '50%',
                          background: 'var(--cyan)', flexShrink: 0
                        }} />
                      )}
                    </div>
                    <div className="alert-message">{alert.message}</div>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <span className={`severity-pill sev-${alert.severity}`}>{alert.severity}</span>
                      <span className="alert-meta">
                        {new Date(alert.created_at).toLocaleString('en', {
                          month: 'short', day: 'numeric',
                          hour: '2-digit', minute: '2-digit'
                        })}
                      </span>
                      {alert.platform && (
                        <span className="alert-meta">· {alert.platform}</span>
                      )}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                  {!alert.is_read && (
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={() => markRead(alert.id)}
                      title="Mark as read"
                    >
                      <Check size={14} />
                    </button>
                  )}
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => deleteAlert(alert.id)}
                    title="Dismiss"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
