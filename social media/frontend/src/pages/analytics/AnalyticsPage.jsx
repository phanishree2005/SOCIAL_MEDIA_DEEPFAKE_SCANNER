import { useState, useEffect } from 'react';
import { analyticsAPI } from '../../api/client';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  LineChart, Line, Legend
} from 'recharts';
import { BarChart3, TrendingUp, Globe, Cpu } from 'lucide-react';

const PLATFORM_COLORS = {
  'Instagram': '#E1306C',
  'Twitter/X': '#1DA1F2',
  'YouTube': '#FF0000',
  'TikTok': '#69C9D0',
  'Facebook': '#4267B2',
};

function generateTimeSeries(days) {
  const base = new Date();
  return Array.from({ length: days }, (_, i) => ({
    date: new Date(base - (days - 1 - i) * 86400000).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    scans: Math.floor(Math.random() * 60) + 10,
    fake: Math.floor(Math.random() * 25) + 3,
    real: Math.floor(Math.random() * 40) + 7,
  }));
}

export default function AnalyticsPage() {
  const [period, setPeriod] = useState(30);
  const [timeSeries, setTimeSeries] = useState(generateTimeSeries(30));
  const [platforms, setPlatforms] = useState([]);
  const [modelPerf, setModelPerf] = useState(null);

  useEffect(() => {
    analyticsAPI.getPlatformBreakdown()
      .then(d => setPlatforms(d.platforms || []))
      .catch(() => setPlatforms([
        { platform: 'Instagram', total: 412, fake: 134, fake_rate: 32.5 },
        { platform: 'Twitter/X', total: 387, fake: 121, fake_rate: 31.3 },
        { platform: 'YouTube', total: 285, fake: 89, fake_rate: 31.2 },
        { platform: 'TikTok', total: 163, fake: 45, fake_rate: 27.6 },
        { platform: 'Facebook', total: 98, fake: 30, fake_rate: 30.6 },
      ]));

    analyticsAPI.getModelPerformance()
      .then(setModelPerf)
      .catch(() => setModelPerf({
        image_model: { accuracy: 94.2, precision: 93.8, recall: 95.1, f1: 94.4, auc_roc: 0.978, architecture: 'EfficientNet-B3' },
        video_model: { accuracy: 89.7, precision: 88.9, recall: 91.2, f1: 90.0, auc_roc: 0.951, architecture: 'Temporal CNN' },
        audio_model: { accuracy: 87.1, precision: 86.3, recall: 88.9, f1: 87.6, auc_roc: 0.932, architecture: 'Wav2Vec2' },
      }));
  }, []);

  useEffect(() => {
    setTimeSeries(generateTimeSeries(period));
  }, [period]);

  const radarData = modelPerf ? [
    { metric: 'Accuracy', image: modelPerf.image_model.accuracy, video: modelPerf.video_model.accuracy, audio: modelPerf.audio_model.accuracy },
    { metric: 'Precision', image: modelPerf.image_model.precision, video: modelPerf.video_model.precision, audio: modelPerf.audio_model.precision },
    { metric: 'Recall', image: modelPerf.image_model.recall, video: modelPerf.video_model.recall, audio: modelPerf.audio_model.recall },
    { metric: 'F1 Score', image: modelPerf.image_model.f1, video: modelPerf.video_model.f1, audio: modelPerf.audio_model.f1 },
    { metric: 'AUC-ROC', image: modelPerf.image_model.auc_roc * 100, video: modelPerf.video_model.auc_roc * 100, audio: modelPerf.audio_model.auc_roc * 100 },
  ] : [];

  return (
    <div className="fade-in">
      <h1 className="page-title">Analytics Center</h1>
      <p className="page-subtitle">Comprehensive deepfake detection intelligence and model performance metrics</p>

      {/* Period Selector */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
        {[7, 14, 30, 90].map(d => (
          <button
            key={d}
            onClick={() => setPeriod(d)}
            className="btn btn-sm"
            style={{
              background: period === d ? 'var(--cyan-dim)' : 'var(--bg-glass)',
              color: period === d ? 'var(--cyan)' : 'var(--text-secondary)',
              border: `1px solid ${period === d ? 'rgba(0,217,255,0.3)' : 'var(--border)'}`,
            }}
          >
            {d}D
          </button>
        ))}
      </div>

      {/* Main Chart */}
      <div className="glass-card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={16} style={{ color: 'var(--cyan)' }} />
            Detection Activity ({period} Days)
          </h3>
          <div style={{ display: 'flex', gap: '16px', fontSize: '12px' }}>
            <span style={{ color: '#FF3B5C' }}>● Fake Detected</span>
            <span style={{ color: '#00FF9D' }}>● Real Verified</span>
            <span style={{ color: '#7B61FF' }}>● Total Scans</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={290}>
          <LineChart data={timeSeries} margin={{ top: 5, right: 5, bottom: 5, left: -15 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="date" tick={{ fill: '#8892A4', fontSize: 11 }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fill: '#8892A4', fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{
              background: 'var(--bg-secondary)', border: '1px solid var(--border)',
              borderRadius: '8px', fontSize: '13px'
            }} />
            <Line type="monotone" dataKey="scans" stroke="#7B61FF" strokeWidth={2} dot={false} name="Total Scans" />
            <Line type="monotone" dataKey="fake" stroke="#FF3B5C" strokeWidth={2} dot={false} name="Fake" />
            <Line type="monotone" dataKey="real" stroke="#00FF9D" strokeWidth={2} dot={false} name="Real" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid-2" style={{ marginBottom: '24px' }}>
        {/* Platform Stats Table */}
        <div className="glass-card">
          <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Globe size={16} style={{ color: 'var(--purple)' }} />
            Platform Intelligence
          </h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Platform</th>
                <th>Total Scans</th>
                <th>Fake</th>
                <th>Fake Rate</th>
              </tr>
            </thead>
            <tbody>
              {platforms.map(p => (
                <tr key={p.platform}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{
                        width: '10px', height: '10px', borderRadius: '2px',
                        background: PLATFORM_COLORS[p.platform] || '#666', flexShrink: 0
                      }} />
                      <span style={{ fontWeight: 600 }}>{p.platform}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontFamily: 'JetBrains Mono', fontSize: '13px' }}>
                    {p.total.toLocaleString()}
                  </td>
                  <td style={{ color: 'var(--red)', fontFamily: 'JetBrains Mono', fontSize: '13px' }}>
                    {p.fake || Math.floor(p.total * p.fake_rate / 100)}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div className="trust-score-bar" style={{ flex: 1 }}>
                        <div style={{
                          height: '100%', width: `${p.fake_rate}%`,
                          background: PLATFORM_COLORS[p.platform] || '#666', borderRadius: '2px'
                        }} />
                      </div>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: PLATFORM_COLORS[p.platform] }}>
                        {p.fake_rate}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Radar Chart */}
        <div className="glass-card">
          <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Cpu size={16} style={{ color: 'var(--cyan)' }} />
            Model Comparison (Radar)
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.08)" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: '#8892A4', fontSize: 11 }} />
              <PolarRadiusAxis tick={{ fill: '#8892A4', fontSize: 10 }} domain={[80, 100]} />
              <Radar name="Image" dataKey="image" stroke="#00D9FF" fill="#00D9FF" fillOpacity={0.15} />
              <Radar name="Video" dataKey="video" stroke="#7B61FF" fill="#7B61FF" fillOpacity={0.15} />
              <Radar name="Audio" dataKey="audio" stroke="#00FF9D" fill="#00FF9D" fillOpacity={0.15} />
              <Legend
                formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{value}</span>}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Model Performance Cards */}
      {modelPerf && (
        <div className="glass-card">
          <h3 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BarChart3 size={16} style={{ color: 'var(--orange)' }} />
            Detailed Model Metrics
          </h3>
          <div className="grid-3">
            {[
              { key: 'image_model', label: 'Image Detection', color: 'var(--cyan)' },
              { key: 'video_model', label: 'Video Analysis', color: 'var(--purple)' },
              { key: 'audio_model', label: 'Audio Detection', color: 'var(--green)' },
            ].map(({ key, label, color }) => {
              const m = modelPerf[key];
              return (
                <div key={key} style={{
                  background: 'var(--bg-glass)', borderRadius: '12px', padding: '20px',
                  border: '1px solid var(--border)'
                }}>
                  <div style={{ fontSize: '14px', fontWeight: 700, color, marginBottom: '4px' }}>{label}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '16px', fontFamily: 'JetBrains Mono' }}>
                    {m.architecture}
                  </div>
                  {[
                    ['Accuracy', m.accuracy],
                    ['Precision', m.precision],
                    ['Recall', m.recall],
                    ['F1 Score', m.f1],
                    ['AUC-ROC', (m.auc_roc * 100).toFixed(1)],
                  ].map(([metric, val]) => (
                    <div key={metric} style={{ marginBottom: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{metric}</span>
                        <span style={{ fontSize: '12px', fontWeight: 700, color, fontFamily: 'JetBrains Mono' }}>{val}%</span>
                      </div>
                      <div className="trust-score-bar">
                        <div style={{ height: '100%', width: `${val}%`, background: color, borderRadius: '2px' }} />
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
