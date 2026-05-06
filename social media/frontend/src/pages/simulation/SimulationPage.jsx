import { useState } from 'react';
import { simulationAPI } from '../../api/client';
import toast from 'react-hot-toast';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Legend
} from 'recharts';
import { Zap, Play, Settings, BarChart2, AlertTriangle, CheckCircle, Info } from 'lucide-react';

const PRESETS = [
  {
    id: 'normal', name: '🌍 Normal Conditions', color: 'var(--green)',
    params: { noise_level: 0.05, compression_ratio: 0.9, bandwidth_kbps: 10000, latency_ms: 10, packet_loss_pct: 0.0, signal_degradation: 0.05 }
  },
  {
    id: 'leo', name: '🛸 LEO Cubesat', color: 'var(--cyan)',
    params: { noise_level: 0.2, compression_ratio: 0.5, bandwidth_kbps: 500, latency_ms: 20, packet_loss_pct: 0.02, signal_degradation: 0.15 }
  },
  {
    id: 'deep_space', name: '🌌 Deep Space Relay', color: 'var(--purple)',
    params: { noise_level: 0.6, compression_ratio: 0.3, bandwidth_kbps: 100, latency_ms: 500, packet_loss_pct: 0.1, signal_degradation: 0.5 }
  },
  {
    id: 'interference', name: '⚡ Heavy Interference', color: 'var(--red)',
    params: { noise_level: 0.85, compression_ratio: 0.4, bandwidth_kbps: 250, latency_ms: 200, packet_loss_pct: 0.2, signal_degradation: 0.7 }
  },
];

const defaultParams = {
  noise_level: 0.3,
  compression_ratio: 0.7,
  bandwidth_kbps: 1000,
  latency_ms: 50,
  packet_loss_pct: 0.05,
  signal_degradation: 0.2,
};

export default function SimulationPage() {
  const [params, setParams] = useState(defaultParams);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [activePreset, setActivePreset] = useState(null);

  const applyPreset = (preset) => {
    setParams(preset.params);
    setActivePreset(preset.id);
    setResult(null);
  };

  const updateParam = (key, value) => {
    setParams(p => ({ ...p, [key]: value }));
    setActivePreset(null);
  };

  const runSimulation = async () => {
    setRunning(true);
    setResult(null);
    try {
      const data = await simulationAPI.run(params);
      setResult(data);
      toast.success('Simulation complete.');
    } catch {
      // Demo fallback
      const noise = params.noise_level;
      const compression = 1 - params.compression_ratio;
      const deg = noise * 0.4 + compression * 0.3 + params.packet_loss_pct * 0.2 + params.signal_degradation * 0.1;
      const baseConf = 85 + Math.random() * 10;
      const simConf = Math.max(20, baseConf * (1 - deg * 0.7) + (Math.random() - 0.5) * 10);
      const drop = baseConf - simConf;
      const reliability = drop < 5 ? 'RELIABLE' : drop < 15 ? 'DEGRADED' : drop < 30 ? 'UNRELIABLE' : 'CRITICAL_FAILURE';

      const noiseSweep = Array.from({ length: 11 }, (_, i) => {
        const nl = i / 10;
        return {
          noise_level: nl,
          confidence: Math.max(10, Math.min(99, baseConf * (1 - nl * 0.65) + (Math.random() - 0.5) * 6)),
          psnr: Math.max(5, 40 - nl * 35)
        };
      });

      setResult({
        simulation_id: crypto.randomUUID(),
        baseline: { result: 'FAKE', confidence: +baseConf.toFixed(1), trust_score: 28 },
        simulated: { result: simConf > 50 ? 'FAKE' : 'REAL', confidence: +simConf.toFixed(1), trust_score: Math.floor(simConf * 0.3) },
        impact: {
          accuracy_drop: +drop.toFixed(1),
          noise_level: noise < 0.2 ? 'low' : noise < 0.5 ? 'medium' : noise < 0.75 ? 'high' : 'extreme',
          result_changed: drop > 40,
          detection_reliability: Math.max(5, 100 - drop * 2.5),
          reliability_class: reliability
        },
        distortion_metrics: {
          psnr_db: +(Math.max(5, 40 - noise * 35)).toFixed(1),
          ssim: +(Math.max(0.05, 1 - noise * 0.8 - compression * 0.4)).toFixed(3),
          quality_score: +(Math.max(5, (1 - noise * 0.8) * 100)).toFixed(1),
          mse: +(noise * 2000 + Math.random() * 500).toFixed(1),
          mae: +(noise * 80 + Math.random() * 20).toFixed(1),
        },
        distortions_applied: [
          compression > 0.1 && 'bandwidth_compression',
          noise > 0.05 && 'atmospheric_noise',
          params.packet_loss_pct > 0.01 && 'packet_loss',
          params.signal_degradation > 0.1 && 'signal_degradation',
          params.latency_ms > 100 && 'latency_blur',
        ].filter(Boolean),
        noise_sweep: noiseSweep,
        recommendation: {
          RELIABLE: 'System performs reliably. All detection metrics within normal bounds.',
          DEGRADED: `Accuracy dropped ${drop.toFixed(0)}%. Manual review recommended for borderline cases.`,
          UNRELIABLE: `Significant degradation detected. Environmental parameters cause substantial accuracy loss.`,
          CRITICAL_FAILURE: 'Critical system failure under these conditions. Manual verification required.'
        }[reliability],
        created_at: new Date().toISOString()
      });
      toast.success('Simulation complete (demo mode).');
    } finally {
      setRunning(false);
    }
  };

  const ReliabilityIcon = ({ cls }) => {
    if (cls === 'RELIABLE') return <CheckCircle size={20} style={{ color: 'var(--green)' }} />;
    if (cls === 'DEGRADED') return <Info size={20} style={{ color: 'var(--yellow)' }} />;
    return <AlertTriangle size={20} style={{ color: 'var(--red)' }} />;
  };

  const reliabilityColor = (cls) => ({
    RELIABLE: 'var(--green)', DEGRADED: 'var(--yellow)',
    UNRELIABLE: 'var(--orange)', CRITICAL_FAILURE: 'var(--red)'
  }[cls] || 'var(--text-secondary)');

  return (
    <div className="fade-in">
      <h1 className="page-title">Environmental Simulation</h1>
      <p className="page-subtitle">Test AI detection robustness under space-like transmission conditions</p>

      <div className="grid-2" style={{ alignItems: 'start', marginBottom: '24px' }}>
        {/* Control Panel */}
        <div>
          {/* Presets */}
          <div className="glass-card" style={{ marginBottom: '16px' }}>
            <h3 style={{ marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Settings size={16} style={{ color: 'var(--cyan)' }} />
              Environment Presets
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {PRESETS.map(preset => (
                <button
                  key={preset.id}
                  onClick={() => applyPreset(preset)}
                  className="btn btn-sm"
                  style={{
                    justifyContent: 'center', fontSize: '12px',
                    background: activePreset === preset.id ? `rgba(0,0,0,0.3)` : 'var(--bg-glass)',
                    border: `1px solid ${activePreset === preset.id ? preset.color : 'var(--border)'}`,
                    color: activePreset === preset.id ? preset.color : 'var(--text-secondary)',
                  }}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* Parameter Sliders */}
          <div className="glass-card">
            <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Zap size={16} style={{ color: 'var(--purple)' }} />
              Simulation Parameters
            </h3>

            {[
              { key: 'noise_level', label: 'Noise Level', min: 0, max: 1, step: 0.01,
                format: v => `${(v * 100).toFixed(0)}%`, desc: 'Atmospheric interference intensity' },
              { key: 'compression_ratio', label: 'Compression Quality', min: 0.1, max: 1, step: 0.05,
                format: v => `${(v * 100).toFixed(0)}%`, desc: 'Bandwidth compression quality' },
              { key: 'bandwidth_kbps', label: 'Bandwidth', min: 50, max: 50000, step: 50,
                format: v => v >= 1000 ? `${(v/1000).toFixed(1)} Mbps` : `${v} kbps`, desc: 'Available transmission bandwidth' },
              { key: 'latency_ms', label: 'Signal Latency', min: 0, max: 2000, step: 10,
                format: v => `${v} ms`, desc: 'Transmission delay simulation' },
              { key: 'packet_loss_pct', label: 'Packet Loss', min: 0, max: 0.5, step: 0.01,
                format: v => `${(v * 100).toFixed(0)}%`, desc: 'Data packet loss probability' },
              { key: 'signal_degradation', label: 'Signal Degradation', min: 0, max: 1, step: 0.01,
                format: v => `${(v * 100).toFixed(0)}%`, desc: 'Overall signal quality loss' },
            ].map(({ key, label, min, max, step, format, desc }) => (
              <div className="slider-container" key={key}>
                <div className="slider-header">
                  <div>
                    <div className="slider-label">{label}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{desc}</div>
                  </div>
                  <div className="slider-value">{format(params[key])}</div>
                </div>
                <input
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  value={params[key]}
                  onChange={e => updateParam(key, parseFloat(e.target.value))}
                  style={{
                    background: `linear-gradient(to right, var(--cyan) 0%, var(--cyan) ${((params[key] - min) / (max - min)) * 100}%, var(--bg-tertiary) ${((params[key] - min) / (max - min)) * 100}%, var(--bg-tertiary) 100%)`
                  }}
                />
              </div>
            ))}

            <button
              className="btn btn-primary"
              onClick={runSimulation}
              disabled={running}
              style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}
              id="run-simulation-btn"
            >
              {running ? (
                <><span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} /> Simulating...</>
              ) : (
                <><Play size={16} /> Run Simulation</>
              )}
            </button>
          </div>
        </div>

        {/* Results Panel */}
        <div>
          {result ? (
            <div className="fade-in">
              {/* Reliability Badge */}
              <div style={{
                background: 'var(--bg-card)', borderRadius: '16px', padding: '20px',
                border: `1px solid ${reliabilityColor(result.impact.reliability_class)}`,
                marginBottom: '16px', boxShadow: `0 0 20px ${reliabilityColor(result.impact.reliability_class)}20`
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <ReliabilityIcon cls={result.impact.reliability_class} />
                  <span style={{
                    fontSize: '16px', fontWeight: 800,
                    color: reliabilityColor(result.impact.reliability_class),
                    fontFamily: 'JetBrains Mono'
                  }}>
                    {result.impact.reliability_class}
                  </span>
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                  {result.recommendation}
                </p>
              </div>

              {/* Detection Comparison */}
              <div className="glass-card" style={{ marginBottom: '16px' }}>
                <h3 style={{ marginBottom: '14px' }}>Detection Comparison</h3>
                <div className="comparison-panel">
                  <div className="comparison-side">
                    <div className="comparison-label">Baseline (Normal)</div>
                    <div style={{
                      fontSize: '28px', fontWeight: 900,
                      color: result.baseline.result === 'FAKE' ? 'var(--red)' : 'var(--green)',
                      fontFamily: 'JetBrains Mono', marginBottom: '4px'
                    }}>
                      {result.baseline.confidence}%
                    </div>
                    <div style={{
                      fontSize: '13px', fontWeight: 700,
                      color: result.baseline.result === 'FAKE' ? 'var(--red)' : 'var(--green)'
                    }}>
                      {result.baseline.result}
                    </div>
                  </div>
                  <div className="comparison-side" style={{ borderLeft: '1px solid var(--border)' }}>
                    <div className="comparison-label">Simulated Environment</div>
                    <div style={{
                      fontSize: '28px', fontWeight: 900,
                      color: result.simulated.result === 'FAKE' ? 'var(--red)' : 'var(--green)',
                      fontFamily: 'JetBrains Mono', marginBottom: '4px'
                    }}>
                      {result.simulated.confidence}%
                    </div>
                    <div style={{
                      fontSize: '13px', fontWeight: 700,
                      color: result.simulated.result === 'FAKE' ? 'var(--red)' : 'var(--green)'
                    }}>
                      {result.simulated.result}
                    </div>
                  </div>
                </div>
                {/* Accuracy Drop */}
                <div style={{
                  display: 'flex', gap: '12px', marginTop: '12px', padding: '12px',
                  background: 'var(--bg-glass)', borderRadius: '8px'
                }}>
                  {[
                    { label: 'Accuracy Drop', value: `-${result.impact.accuracy_drop}%`, color: 'var(--red)' },
                    { label: 'Reliability Score', value: `${result.impact.detection_reliability?.toFixed(0)}%`, color: reliabilityColor(result.impact.reliability_class) },
                    { label: 'Noise Level', value: result.impact.noise_level?.toUpperCase(), color: 'var(--orange)' },
                    { label: 'Result Changed', value: result.impact.result_changed ? 'YES' : 'NO', color: result.impact.result_changed ? 'var(--red)' : 'var(--green)' },
                  ].map(({ label, value, color }) => (
                    <div key={label} style={{ flex: 1, textAlign: 'center' }}>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>{label}</div>
                      <div style={{ fontSize: '15px', fontWeight: 800, color, fontFamily: 'JetBrains Mono' }}>{value}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Noise Sweep Chart */}
              {result.noise_sweep && (
                <div className="glass-card" style={{ marginBottom: '16px' }}>
                  <h3 style={{ marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <BarChart2 size={16} style={{ color: 'var(--cyan)' }} />
                    Accuracy vs Noise Level
                  </h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={result.noise_sweep} margin={{ top: 5, right: 5, bottom: 5, left: -15 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="noise_level" tick={{ fill: '#8892A4', fontSize: 11 }} tickLine={false} axisLine={false}
                        tickFormatter={v => `${(v * 100).toFixed(0)}%`} />
                      <YAxis tick={{ fill: '#8892A4', fontSize: 11 }} tickLine={false} axisLine={false} unit="%" />
                      <Tooltip contentStyle={{
                        background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px'
                      }} formatter={(v, n) => [`${v.toFixed(1)}%`, n]} />
                      <ReferenceLine x={params.noise_level} stroke="var(--purple)" strokeDasharray="4 4" />
                      <Line type="monotone" dataKey="confidence" stroke="#00D9FF" strokeWidth={2} dot={false} name="Confidence" />
                      <Line type="monotone" dataKey="psnr" stroke="#7B61FF" strokeWidth={2} dot={false} name="PSNR (dB)" />
                    </LineChart>
                  </ResponsiveContainer>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', marginTop: '8px' }}>
                    Purple dashed line = current noise level
                  </div>
                </div>
              )}

              {/* Distortion Metrics */}
              <div className="glass-card">
                <h3 style={{ marginBottom: '14px' }}>Signal Quality Metrics</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  {[
                    { label: 'PSNR', value: `${result.distortion_metrics.psnr_db} dB`, color: 'var(--cyan)' },
                    { label: 'SSIM', value: result.distortion_metrics.ssim, color: 'var(--purple)' },
                    { label: 'Quality Score', value: `${result.distortion_metrics.quality_score}%`, color: 'var(--green)' },
                    { label: 'MSE', value: result.distortion_metrics.mse, color: 'var(--orange)' },
                  ].map(({ label, value, color }) => (
                    <div key={label} style={{
                      background: 'var(--bg-glass)', borderRadius: '8px', padding: '12px', textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase' }}>{label}</div>
                      <div style={{ fontSize: '18px', fontWeight: 800, color, fontFamily: 'JetBrains Mono' }}>{value}</div>
                    </div>
                  ))}
                </div>
                {result.distortions_applied?.length > 0 && (
                  <div style={{ marginTop: '12px' }}>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>Applied Distortions:</div>
                    <div className="flags-list">
                      {result.distortions_applied.map(d => (
                        <span key={d} className="flag-chip" style={{ background: 'rgba(123,97,255,0.12)', color: '#A598FF', borderColor: 'rgba(123,97,255,0.25)' }}>
                          {d.replace(/_/g, ' ')}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="glass-card" style={{ textAlign: 'center', padding: '60px 32px' }}>
              <div style={{ fontSize: '56px', marginBottom: '16px' }}>🌌</div>
              <h3 style={{ marginBottom: '8px', color: 'var(--text-secondary)' }}>Awaiting Simulation</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                Configure parameters and run the simulation to see how environmental conditions affect deepfake detection accuracy.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
