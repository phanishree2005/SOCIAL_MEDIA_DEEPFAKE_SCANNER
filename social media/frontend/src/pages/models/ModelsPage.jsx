import { ShieldAlert, Cpu, Target, Activity, CheckCircle } from 'lucide-react';

const models = [
  {
    name: 'EfficientNet-B3',
    type: 'Image Detection',
    description: 'Detects face swaps, GAN artifacts, and manipulation in still images using compound scaling and transfer learning.',
    accuracy: 94.2, precision: 93.8, recall: 95.1, f1: 94.4, auc: 0.978,
    color: 'var(--cyan)', icon: '🖼️',
    status: 'ACTIVE', version: 'v1.4.2',
    features: ['Face swap detection', 'GAN artifact analysis', 'Frequency domain forensics', 'Grad-CAM explainability'],
  },
  {
    name: 'Temporal CNN + LSTM',
    type: 'Video Analysis',
    description: 'Analyzes temporal consistency across video frames, detecting unnatural facial movements and flickering artifacts.',
    accuracy: 89.7, precision: 88.9, recall: 91.2, f1: 90.0, auc: 0.951,
    color: 'var(--purple)', icon: '🎬',
    status: 'ACTIVE', version: 'v1.2.0',
    features: ['Frame-level analysis', 'Temporal consistency check', 'Motion artifact detection', 'Identity tracking'],
  },
  {
    name: 'Wav2Vec2 + SpectroNet',
    type: 'Audio Detection',
    description: 'Combines Wav2Vec2 speech representations with mel-spectrogram CNN to identify synthetic voices and TTS artifacts.',
    accuracy: 87.1, precision: 86.3, recall: 88.9, f1: 87.6, auc: 0.932,
    color: 'var(--green)', icon: '🎵',
    status: 'ACTIVE', version: 'v1.1.3',
    features: ['TTS detection', 'Voice cloning detection', 'Spectral anomaly analysis', 'Lip-sync verification'],
  },
  {
    name: 'Grad-CAM Engine',
    type: 'Explainability Module',
    description: 'Generates visual explanations by back-propagating gradients through CNNs to produce heatmap overlays.',
    accuracy: null, precision: null, recall: null, f1: null, auc: null,
    color: 'var(--orange)', icon: '🔬',
    status: 'ACTIVE', version: 'v2.0.0',
    features: ['Manipulation heatmaps', 'Region highlighting', 'Attention visualization', 'Boundary detection'],
  },
  {
    name: 'Trust Scoring Engine',
    type: 'Credibility Assessment',
    description: 'Weighted multi-factor scoring system that combines model confidence, metadata, and platform signals.',
    accuracy: null, precision: null, recall: null, f1: null, auc: null,
    color: 'var(--yellow)', icon: '⚖️',
    status: 'ACTIVE', version: 'v1.0.5',
    features: ['Multi-factor scoring', 'Platform reputation weighting', 'Metadata integrity check', 'Confidence normalization'],
  },
  {
    name: 'Simulation Engine',
    type: 'Robustness Testing',
    description: 'Tests AI model robustness under simulated transmission distortions including noise, compression, and packet loss.',
    accuracy: null, precision: null, recall: null, f1: null, auc: null,
    color: 'var(--red)', icon: '🌌',
    status: 'ACTIVE', version: 'v1.3.0',
    features: ['Noise injection', 'Bandwidth simulation', 'Packet loss modeling', 'PSNR/SSIM analysis'],
  },
];

export default function ModelsPage() {
  return (
    <div className="fade-in">
      <h1 className="page-title">AI Model Registry</h1>
      <p className="page-subtitle">Deployed detection models, architectures, and performance metrics</p>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
        {[
          { label: 'Active Models', value: 6, color: 'var(--green)' },
          { label: 'Avg Accuracy', value: '90.3%', color: 'var(--cyan)' },
          { label: 'Architectures', value: 4, color: 'var(--purple)' },
          { label: 'GPU Compute', value: 'RTX A4000', color: 'var(--orange)' },
        ].map(({ label, value, color }) => (
          <div key={label} className="glass-card-sm" style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: '20px', fontWeight: 800, color, fontFamily: 'JetBrains Mono' }}>{value}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        {models.map(m => (
          <div className="glass-card" key={m.name}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <div style={{
                  width: '44px', height: '44px', borderRadius: '12px',
                  background: `${m.color}20`, border: `1px solid ${m.color}40`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px'
                }}>
                  {m.icon}
                </div>
                <div>
                  <div style={{ fontFamily: 'JetBrains Mono', fontSize: '14px', fontWeight: 700, color: m.color }}>
                    {m.name}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{m.type}</div>
                </div>
              </div>
              <div style={{ display: 'flex', align: 'center', gap: '6px' }}>
                <span className="status-dot status-online" />
                <span style={{ fontSize: '11px', color: 'var(--green)', fontWeight: 700 }}>ACTIVE</span>
              </div>
            </div>

            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6', marginBottom: '14px' }}>
              {m.description}
            </p>

            {m.accuracy && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '14px' }}>
                {[
                  { label: 'Accuracy', value: `${m.accuracy}%` },
                  { label: 'Precision', value: `${m.precision}%` },
                  { label: 'Recall', value: `${m.recall}%` },
                  { label: 'AUC-ROC', value: m.auc.toFixed(3) },
                ].map(({ label, value }) => (
                  <div key={label} style={{ background: 'var(--bg-glass)', borderRadius: '6px', padding: '8px', textAlign: 'center' }}>
                    <div style={{ fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '2px' }}>{label}</div>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: m.color, fontFamily: 'JetBrains Mono' }}>{value}</div>
                  </div>
                ))}
              </div>
            )}

            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Capabilities
              </div>
              <div className="flags-list">
                {m.features.map(f => (
                  <span key={f} style={{
                    background: `${m.color}15`, color: m.color,
                    border: `1px solid ${m.color}30`,
                    borderRadius: '6px', padding: '3px 8px', fontSize: '11px', fontWeight: 500
                  }}>
                    {f}
                  </span>
                ))}
              </div>
            </div>

            <div style={{
              display: 'flex', alignItems: 'center', gap: '8px', marginTop: '14px',
              paddingTop: '12px', borderTop: '1px solid var(--border)',
              fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono'
            }}>
              <span style={{ color: m.color }}>{m.version}</span>
              <span>·</span>
              <span>PyTorch 2.2</span>
              <span>·</span>
              <span>CUDA 12.1</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
