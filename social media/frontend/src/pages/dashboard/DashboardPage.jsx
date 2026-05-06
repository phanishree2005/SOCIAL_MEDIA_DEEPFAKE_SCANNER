import { useState, useEffect } from 'react';
import { analyticsAPI } from '../../api/client';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';
import { TrendingUp, TrendingDown, Eye, AlertTriangle, Shield, Activity, CheckCircle, Target } from 'lucide-react';

const COLORS = ['#E1306C', '#1DA1F2', '#FF0000', '#69C9D0', '#4267B2'];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [timeSeries, setTimeSeries] = useState([]);
  const [platforms, setPlatforms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsAPI.getDashboard(),
      analyticsAPI.getTimeSeries(14),
      analyticsAPI.getPlatformBreakdown(),
    ]).then(([dash, ts, plat]) => {
      setStats(dash);
      setTimeSeries(ts.data || []);
      setPlatforms(plat.platforms || []);
    }).catch(() => {
      // Demo data fallback
      setStats({
        total_scans: 1247, fake_detected: 389, real_verified: 858,
        active_alerts: 12, avg_confidence: 87.3, detection_rate: 91.2,
        model_accuracy: { image: 94.2, video: 89.7, audio: 87.1 }
      });
      const base = new Date();
      setTimeSeries(Array.from({ length: 14 }, (_, i) => ({
        date: new Date(base - (13 - i) * 86400000).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
        scans: Math.floor(Math.random() * 50) + 10,
        fake_detected: Math.floor(Math.random() * 20) + 2,
        real: Math.floor(Math.random() * 35) + 8
      })));
      setPlatforms([
        { platform: 'Instagram', total: 412, fake: 134, fake_rate: 32.5, color: '#E1306C' },
        { platform: 'Twitter/X', total: 387, fake: 121, fake_rate: 31.3, color: '#1DA1F2' },
        { platform: 'YouTube', total: 285, fake: 89, fake_rate: 31.2, color: '#FF0000' },
        { platform: 'TikTok', total: 163, fake: 45, fake_rate: 27.6, color: '#69C9D0' },
        { platform: 'Facebook', total: 98, fake: 30, fake_rate: 30.6, color: '#4267B2' },
      ]);
    }).finally(() => setLoading(false));
  }, []);

  const statCards = [
    {
      label: 'Total Scans', value: stats?.total_scans?.toLocaleString() ?? '—',
      icon: Eye, color: 'var(--cyan)', bg: 'var(--cyan-dim)', trend: '+12%', up: true
    },
    {
      label: 'Deepfakes Detected', value: stats?.fake_detected?.toLocaleString() ?? '—',
      icon: AlertTriangle, color: 'var(--red)', bg: 'var(--red-dim)', trend: '+8%', up: false
    },
    {
      label: 'Verified Real', value: stats?.real_verified?.toLocaleString() ?? '—',
      icon: CheckCircle, color: 'var(--green)', bg: 'var(--green-dim)', trend: '+15%', up: true
    },
    {
      label: 'Active Alerts', value: stats?.active_alerts ?? '—',
      icon: Shield, color: 'var(--orange)', bg: 'rgba(255, 140, 66, 0.12)', trend: '-3', up: true
    },
    {
      label: 'Avg Confidence', value: stats ? `${stats.avg_confidence}%` : '—',
      icon: Target, color: 'var(--purple)', bg: 'var(--purple-dim)', trend: '+2.1%', up: true
    },
    {
      label: 'Detection Rate', value: stats ? `${stats.detection_rate}%` : '—',
      icon: Activity, color: 'var(--cyan)', bg: 'var(--cyan-dim)', trend: 'Stable', up: true
    },
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{ width: '48px', height: '48px', borderWidth: '3px', margin: '0 auto 16px' }} />
          <p style={{ color: 'var(--text-secondary)' }}>Loading intelligence dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <h1 className="page-title">Intelligence Dashboard</h1>
      <p className="page-subtitle">Real-time deepfake detection overview · Social Media Monitoring Active</p>

      {/* Quick Stats */}
      <div className="stats-grid">
        {statCards.map(({ label, value, icon: Icon, color, bg, trend, up }) => (
          <div className="stat-card" key={label}>
            <div className="stat-icon" style={{ background: bg }}>
              <Icon size={20} style={{ color }} />
            </div>
            <div className="stat-value" style={{ color }}>{value}</div>
            <div className="stat-label">{label}</div>
            <div className={`stat-trend ${up ? 'trend-up' : 'trend-down'}`}>
              {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {trend} this week
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid-2" style={{ marginBottom: '24px', alignItems: 'start' }}>
        {/* Detection Trend */}
        <div className="glass-card">
          <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={16} style={{ color: 'var(--cyan)' }} />
            Detection Trend (14 Days)
          </h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={timeSeries} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
              <defs>
                <linearGradient id="fakeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF3B5C" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#FF3B5C" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="realGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00FF9D" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00FF9D" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#8892A4', fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: '#8892A4', fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{
                background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                borderRadius: '8px', fontSize: '13px'
              }} />
              <Area type="monotone" dataKey="fake_detected" stroke="#FF3B5C" strokeWidth={2} fill="url(#fakeGrad)" name="Fake" />
              <Area type="monotone" dataKey="real" stroke="#00FF9D" strokeWidth={2} fill="url(#realGrad)" name="Real" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Platform Breakdown */}
        <div className="glass-card">
          <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Target size={16} style={{ color: 'var(--purple)' }} />
            Platform Breakdown
          </h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={platforms}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={4}
                dataKey="total"
                nameKey="platform"
              >
                {platforms.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{
                background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                borderRadius: '8px', fontSize: '13px'
              }} />
              <Legend
                formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Model Performance + Bar Chart */}
      <div className="grid-2">
        {/* Model Accuracy */}
        <div className="glass-card">
          <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield size={16} style={{ color: 'var(--green)' }} />
            AI Model Performance
          </h3>
          {[
            { label: 'Image Detection (EfficientNet)', value: stats?.model_accuracy?.image ?? 94.2, color: 'var(--cyan)' },
            { label: 'Video Analysis (Temporal CNN)', value: stats?.model_accuracy?.video ?? 89.7, color: 'var(--purple)' },
            { label: 'Audio Detection (Wav2Vec2)', value: stats?.model_accuracy?.audio ?? 87.1, color: 'var(--green)' },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{label}</span>
                <span style={{ fontSize: '14px', fontWeight: 700, color, fontFamily: 'JetBrains Mono' }}>{value}%</span>
              </div>
              <div className="trust-score-bar">
                <div
                  className="trust-score-fill"
                  style={{ width: `${value}%`, background: color }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Platform Fake Rate */}
        <div className="glass-card">
          <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={16} style={{ color: 'var(--red)' }} />
            Fake Rate by Platform
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={platforms} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="platform" tick={{ fill: '#8892A4', fontSize: 10 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fill: '#8892A4', fontSize: 11 }} tickLine={false} axisLine={false} unit="%" />
              <Tooltip contentStyle={{
                background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                borderRadius: '8px', fontSize: '13px'
              }} />
              <Bar dataKey="fake_rate" name="Fake Rate %" radius={[4, 4, 0, 0]}>
                {platforms.map((entry, index) => (
                  <Cell key={index} fill={entry.color || COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
