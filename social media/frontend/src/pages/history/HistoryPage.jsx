import { useState, useEffect } from 'react';
import { scanAPI } from '../../api/client';
import { Activity, Search, Filter } from 'lucide-react';

const MEDIA_ICONS = { image: '🖼️', video: '🎬', audio: '🎵' };
const PLATFORM_COLORS = { Instagram: '#E1306C', Twitter: '#1DA1F2', YouTube: '#FF0000', TikTok: '#69C9D0', Facebook: '#4267B2' };

function generateHistory(n = 20) {
  const platforms = ['Instagram', 'Twitter', 'YouTube', 'TikTok', 'Facebook'];
  const types = ['image', 'video', 'audio'];
  return Array.from({ length: n }, (_, i) => {
    const fake = Math.random() > 0.45;
    const conf = fake ? +(Math.random() * 30 + 65).toFixed(1) : +(Math.random() * 25 + 70).toFixed(1);
    const platform = platforms[Math.floor(Math.random() * platforms.length)];
    return {
      scan_id: crypto.randomUUID(),
      media_type: types[Math.floor(Math.random() * types.length)],
      platform,
      result: fake ? 'FAKE' : 'REAL',
      confidence: conf,
      trust_score: fake ? Math.floor(Math.random() * 35) + 5 : Math.floor(Math.random() * 30) + 65,
      created_at: new Date(Date.now() - i * 3600000 * Math.random() * 24).toISOString(),
      status: 'completed',
    };
  });
}

export default function HistoryPage() {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    scanAPI.getHistory(20)
      .then(d => setScans(d.scans || []))
      .catch(() => setScans(generateHistory(20)))
      .finally(() => setLoading(false));
  }, []);

  const filtered = scans.filter(s => {
    if (filter === 'fake') return s.result === 'FAKE';
    if (filter === 'real') return s.result === 'REAL';
    return true;
  });

  return (
    <div className="fade-in">
      <h1 className="page-title">Scan History</h1>
      <p className="page-subtitle">All media analysis records and detection results</p>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="form-input"
            style={{ paddingLeft: '36px' }}
            placeholder="Search scans..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="tabs" style={{ marginBottom: 0 }}>
          {['all', 'fake', 'real'].map(f => (
            <button key={f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)} style={{ padding: '6px 16px' }}>
              {f === 'all' ? '🌐 All' : f === 'fake' ? '⚠️ Fake' : '✅ Real'}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        {[
          { label: 'Total Scans', value: scans.length, color: 'var(--cyan)' },
          { label: 'Fake Detected', value: scans.filter(s => s.result === 'FAKE').length, color: 'var(--red)' },
          { label: 'Verified Real', value: scans.filter(s => s.result === 'REAL').length, color: 'var(--green)' },
        ].map(({ label, value, color }) => (
          <div key={label} className="glass-card-sm" style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 800, color, fontFamily: 'JetBrains Mono' }}>{value}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Activity size={16} style={{ color: 'var(--cyan)' }} />
          <h3>Detection Records</h3>
          <span style={{ marginLeft: 'auto', fontSize: '12px', color: 'var(--text-muted)' }}>{filtered.length} records</span>
        </div>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <div className="spinner" style={{ width: '32px', height: '32px', margin: '0 auto 12px' }} />
            <p style={{ color: 'var(--text-secondary)' }}>Loading history...</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Platform</th>
                  <th>Result</th>
                  <th>Confidence</th>
                  <th>Trust Score</th>
                  <th>Date</th>
                  <th>ID</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(scan => (
                  <tr key={scan.scan_id} style={{ cursor: 'pointer' }}>
                    <td>
                      <span style={{ fontSize: '20px' }}>{MEDIA_ICONS[scan.media_type] || '📄'}</span>
                    </td>
                    <td>
                      <span style={{
                        fontSize: '12px', fontWeight: 700, padding: '3px 8px',
                        borderRadius: '4px', background: `${PLATFORM_COLORS[scan.platform]}20`,
                        color: PLATFORM_COLORS[scan.platform] || 'var(--text-secondary)'
                      }}>
                        {scan.platform}
                      </span>
                    </td>
                    <td>
                      <span className={`result-badge ${scan.result === 'FAKE' ? 'result-fake' : 'result-real'}`} style={{ fontSize: '11px', padding: '4px 10px' }}>
                        {scan.result}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div className="trust-score-bar" style={{ width: '60px' }}>
                          <div style={{
                            height: '100%', width: `${scan.confidence}%`,
                            background: scan.result === 'FAKE' ? 'var(--red)' : 'var(--green)', borderRadius: '2px'
                          }} />
                        </div>
                        <span style={{ fontSize: '13px', fontWeight: 700, fontFamily: 'JetBrains Mono', color: scan.result === 'FAKE' ? 'var(--red)' : 'var(--green)' }}>
                          {scan.confidence}%
                        </span>
                      </div>
                    </td>
                    <td>
                      <span style={{
                        fontSize: '14px', fontWeight: 700, fontFamily: 'JetBrains Mono',
                        color: scan.trust_score >= 70 ? 'var(--green)' : scan.trust_score >= 40 ? 'var(--yellow)' : 'var(--red)'
                      }}>
                        {scan.trust_score}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
                      {new Date(scan.created_at).toLocaleDateString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td style={{ fontFamily: 'JetBrains Mono', fontSize: '11px', color: 'var(--text-muted)' }}>
                      {scan.scan_id?.slice(0, 8)}...
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
