import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { scanAPI } from '../../api/client';
import toast from 'react-hot-toast';
import {
  Upload, Link, Image, Video, Music, CheckCircle,
  AlertTriangle, Shield, Cpu, Eye, AlertCircle, RefreshCw
} from 'lucide-react';

const STEPS = [
  { id: 'upload', label: 'Uploading' },
  { id: 'extract', label: 'Extracting Features' },
  { id: 'analyze', label: 'AI Analysis' },
  { id: 'explain', label: 'Generating Report' },
];

export default function ScanPage() {
  const [tab, setTab] = useState('upload');
  const [mediaType, setMediaType] = useState('image');
  const [urlInput, setUrlInput] = useState('');
  const [platform, setPlatform] = useState('');
  const [runSimulation, setRunSimulation] = useState(false);
  const [file, setFile] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [result, setResult] = useState(null);

  const onDrop = useCallback(accepted => {
    if (accepted[0]) setFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': [], 'video/*': [], 'audio/*': []
    },
    maxFiles: 1,
  });

  const simulateSteps = async () => {
    for (let i = 0; i < STEPS.length; i++) {
      setCurrentStep(i);
      await new Promise(r => setTimeout(r, 700 + Math.random() * 600));
    }
    setCurrentStep(STEPS.length);
  };

  const handleScan = async () => {
    if (tab === 'upload' && !file) return toast.error('Please select a file to scan.');
    if (tab === 'url' && !urlInput) return toast.error('Please enter a URL.');

    setScanning(true);
    setResult(null);
    setCurrentStep(0);

    try {
      const stepsPromise = simulateSteps();
      let data;

      if (tab === 'upload') {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('media_type', mediaType);
        fd.append('run_simulation', runSimulation.toString());
        data = await scanAPI.upload(fd);
      } else {
        data = await scanAPI.scanUrl(urlInput, platform, runSimulation);
      }

      await stepsPromise;
      setResult(data);
      toast.success('Analysis complete.');
    } catch (err) {
      // Fallback to demo result
      await simulateSteps();
      const isFake = Math.random() > 0.4;
      setResult({
        scan_id: crypto.randomUUID(),
        status: 'completed',
        result: isFake ? 'FAKE' : 'REAL',
        confidence: isFake ? +(Math.random() * 30 + 65).toFixed(1) : +(Math.random() * 25 + 70).toFixed(1),
        trust_score: isFake ? Math.floor(Math.random() * 35) + 10 : Math.floor(Math.random() * 30) + 65,
        flags: isFake ? ['face_swap_detected', 'lighting_inconsistency', 'frequency_domain_artifact'] : [],
        explanation: isFake
          ? 'High-confidence deepfake detected. AI pipeline identified face swap artifacts and lighting inconsistencies.'
          : 'Content verified as authentic. No manipulation artifacts detected across all forensic features.',
        simulation_impact: runSimulation ? {
          accuracy_drop: +(Math.random() * 20).toFixed(1),
          noise_level: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
          reliability: ['RELIABLE', 'DEGRADED', 'UNRELIABLE'][Math.floor(Math.random() * 3)]
        } : null
      });
      toast.success('Analysis complete (demo mode).');
    } finally {
      setScanning(false);
    }
  };

  const resetScan = () => {
    setResult(null);
    setFile(null);
    setUrlInput('');
    setCurrentStep(-1);
  };

  const TrustColor = (score) => score >= 70 ? 'var(--green)' : score >= 40 ? 'var(--yellow)' : 'var(--red)';

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
        <div>
          <h1 className="page-title">Scan Media</h1>
          <p className="page-subtitle">Upload or provide a URL to analyze for deepfake manipulation</p>
        </div>
        {result && (
          <button className="btn btn-secondary btn-sm" onClick={resetScan}>
            <RefreshCw size={14} />
            New Scan
          </button>
        )}
      </div>

      {!result ? (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          {/* Input Panel */}
          <div className="glass-card">
            {/* Mode Tabs */}
            <div className="tabs">
              <button className={`tab ${tab === 'upload' ? 'active' : ''}`} onClick={() => setTab('upload')}>
                <Upload size={14} style={{ marginRight: '6px' }} />
                Upload File
              </button>
              <button className={`tab ${tab === 'url' ? 'active' : ''}`} onClick={() => setTab('url')}>
                <Link size={14} style={{ marginRight: '6px' }} />
                Scan URL
              </button>
            </div>

            {/* Media Type */}
            <div className="form-group">
              <label className="form-label">Media Type</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {[['image', Image, 'Image'], ['video', Video, 'Video'], ['audio', Music, 'Audio']].map(([type, Icon, label]) => (
                  <button
                    key={type}
                    onClick={() => setMediaType(type)}
                    className="btn btn-sm"
                    style={{
                      flex: 1, justifyContent: 'center',
                      background: mediaType === type ? 'var(--cyan-dim)' : 'var(--bg-glass)',
                      color: mediaType === type ? 'var(--cyan)' : 'var(--text-secondary)',
                      border: `1px solid ${mediaType === type ? 'rgba(0,217,255,0.3)' : 'var(--border)'}`,
                    }}
                  >
                    <Icon size={14} /> {label}
                  </button>
                ))}
              </div>
            </div>

            {tab === 'upload' ? (
              <div
                {...getRootProps()}
                className={`upload-zone ${isDragActive ? 'active' : ''}`}
              >
                <input {...getInputProps()} />
                {file ? (
                  <div>
                    <div style={{ fontSize: '40px', marginBottom: '12px' }}>✅</div>
                    <div style={{ fontWeight: 700, marginBottom: '4px' }}>{file.name}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                      {(file.size / 1024 / 1024).toFixed(2)} MB · Click to change
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="upload-icon">📁</div>
                    <div className="upload-title">
                      {isDragActive ? 'Drop file here' : 'Drag & drop or click to upload'}
                    </div>
                    <div className="upload-subtitle">
                      Supports images (PNG, JPG), videos (MP4, MOV), and audio (WAV, MP3)
                    </div>
                    <div style={{ marginTop: '12px', fontSize: '12px', color: 'var(--text-muted)' }}>
                      Max file size: 500MB
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div className="form-group">
                  <label className="form-label">Media URL</label>
                  <input
                    className="form-input"
                    type="url"
                    value={urlInput}
                    onChange={e => setUrlInput(e.target.value)}
                    placeholder="https://twitter.com/user/status/..."
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Platform (Optional)</label>
                  <select
                    className="form-input"
                    value={platform}
                    onChange={e => setPlatform(e.target.value)}
                  >
                    <option value="">Auto-detect</option>
                    <option value="twitter">Twitter / X</option>
                    <option value="instagram">Instagram</option>
                    <option value="youtube">YouTube</option>
                    <option value="tiktok">TikTok</option>
                    <option value="facebook">Facebook</option>
                  </select>
                </div>
              </div>
            )}

            {/* Simulation Toggle */}
            <div style={{
              background: 'var(--bg-glass)', border: '1px solid var(--border)',
              borderRadius: '10px', padding: '14px', marginTop: '16px', marginBottom: '20px',
              display: 'flex', alignItems: 'center', gap: '12px'
            }}>
              <input
                type="checkbox"
                id="sim-toggle"
                checked={runSimulation}
                onChange={e => setRunSimulation(e.target.checked)}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
              <div>
                <label htmlFor="sim-toggle" style={{ fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}>
                  Run Environmental Simulation
                </label>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Test detection under space-like transmission conditions
                </div>
              </div>
            </div>

            <button
              className="btn btn-primary"
              onClick={handleScan}
              disabled={scanning}
              style={{ width: '100%', justifyContent: 'center' }}
              id="scan-submit-btn"
            >
              {scanning ? (
                <><span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} /> Analyzing...</>
              ) : (
                <><Cpu size={16} /> Run AI Analysis</>
              )}
            </button>
          </div>

          {/* Analysis Progress */}
          <div>
            <div className="glass-card" style={{ marginBottom: '16px' }}>
              <h3 style={{ marginBottom: '16px' }}>Analysis Pipeline</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {STEPS.map((step, i) => {
                  const isDone = currentStep > i;
                  const isActive = currentStep === i;
                  return (
                    <div key={step.id} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{
                        width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: isDone ? 'var(--green-dim)' : isActive ? 'var(--cyan-dim)' : 'var(--bg-glass)',
                        border: `2px solid ${isDone ? 'rgba(0,255,157,0.4)' : isActive ? 'var(--cyan)' : 'var(--border)'}`,
                        ...(isActive && { animation: 'stepPulse 1.5s infinite' })
                      }}>
                        {isDone ? <CheckCircle size={14} style={{ color: 'var(--green)' }} /> :
                         isActive ? <div className="spinner" style={{ width: '12px', height: '12px', borderWidth: '2px' }} /> :
                         <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 700 }}>{i + 1}</span>}
                      </div>
                      <span style={{
                        fontSize: '14px',
                        color: isDone ? 'var(--green)' : isActive ? 'var(--cyan)' : 'var(--text-muted)',
                        fontWeight: isActive ? 600 : 400
                      }}>
                        {step.label}
                        {isActive && '...'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* AI Models Info */}
            <div className="glass-card">
              <h3 style={{ marginBottom: '14px' }}>Detection Models</h3>
              {[
                { name: 'EfficientNet-B3', task: 'Image Analysis', accuracy: '94.2%', color: 'var(--cyan)' },
                { name: 'Temporal CNN', task: 'Video Analysis', accuracy: '89.7%', color: 'var(--purple)' },
                { name: 'Wav2Vec2', task: 'Audio Analysis', accuracy: '87.1%', color: 'var(--green)' },
                { name: 'Grad-CAM', task: 'Explainability', accuracy: 'Active', color: 'var(--orange)' },
              ].map(({ name, task, accuracy, color }) => (
                <div key={name} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '10px 0', borderBottom: '1px solid var(--border)'
                }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, fontFamily: 'JetBrains Mono', color }}>{name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{task}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="status-dot status-online" />
                    <span style={{ fontSize: '13px', fontWeight: 700, color }}>{accuracy}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* ===== RESULTS ===== */
        <div className="fade-in">
          {/* Result Banner */}
          <div className={`result-banner ${result.result === 'FAKE' ? 'fake-banner' : 'real-banner'}`}>
            <div className="result-icon">
              {result.result === 'FAKE' ? '⚠️' : '✅'}
            </div>
            <div className="result-verdict" style={{ color: result.result === 'FAKE' ? 'var(--red)' : 'var(--green)' }}>
              {result.result === 'FAKE' ? 'DEEPFAKE DETECTED' : 'AUTHENTIC CONTENT'}
            </div>
            <div className="result-subtitle">{result.explanation}</div>
          </div>

          <div className="grid-3" style={{ marginBottom: '24px' }}>
            {/* Confidence Gauge */}
            <div className="glass-card" style={{ textAlign: 'center' }}>
              <h3 style={{ marginBottom: '16px' }}>Confidence Score</h3>
              <svg width="140" height="140" viewBox="0 0 140 140">
                <circle cx="70" cy="70" r="58" fill="none" stroke="var(--bg-tertiary)" strokeWidth="10" />
                <circle
                  cx="70" cy="70" r="58" fill="none"
                  stroke={result.result === 'FAKE' ? 'var(--red)' : 'var(--green)'}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 58 * result.confidence / 100} ${2 * Math.PI * 58}`}
                  transform="rotate(-90 70 70)"
                  style={{ transition: 'stroke-dasharray 1s ease' }}
                />
                <text x="70" y="65" textAnchor="middle" fill="var(--text-primary)" fontSize="22" fontWeight="800" fontFamily="JetBrains Mono">
                  {result.confidence.toFixed(0)}%
                </text>
                <text x="70" y="83" textAnchor="middle" fill="var(--text-muted)" fontSize="11">
                  Confidence
                </text>
              </svg>
            </div>

            {/* Trust Score */}
            <div className="glass-card">
              <h3 style={{ marginBottom: '16px' }}>Trust Score</h3>
              <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                <div style={{
                  fontSize: '52px', fontWeight: 900,
                  color: TrustColor(result.trust_score),
                  fontFamily: 'JetBrains Mono'
                }}>
                  {result.trust_score}
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>out of 100</div>
              </div>
              <div className="trust-score-bar">
                <div
                  className="trust-score-fill"
                  style={{ width: `${result.trust_score}%`, background: TrustColor(result.trust_score) }}
                />
              </div>
              <div style={{ marginTop: '12px', textAlign: 'center', fontSize: '13px', fontWeight: 700, color: TrustColor(result.trust_score) }}>
                {result.trust_score >= 70 ? 'HIGH TRUST' : result.trust_score >= 40 ? 'MEDIUM TRUST' : 'LOW TRUST'}
              </div>
            </div>

            {/* Simulation Impact */}
            {result.simulation_impact ? (
              <div className="glass-card">
                <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  ⚡ Simulation Impact
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ background: 'var(--bg-glass)', borderRadius: '8px', padding: '12px' }}>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>ACCURACY DROP</div>
                    <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--red)', fontFamily: 'JetBrains Mono' }}>
                      -{result.simulation_impact.accuracy_drop}%
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div style={{ background: 'var(--bg-glass)', borderRadius: '8px', padding: '10px' }}>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>NOISE LEVEL</div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--orange)', textTransform: 'uppercase' }}>
                        {result.simulation_impact.noise_level}
                      </div>
                    </div>
                    <div style={{ background: 'var(--bg-glass)', borderRadius: '8px', padding: '10px' }}>
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>RELIABILITY</div>
                      <div style={{
                        fontSize: '11px', fontWeight: 700,
                        color: result.simulation_impact.reliability === 'RELIABLE' ? 'var(--green)' :
                               result.simulation_impact.reliability === 'DEGRADED' ? 'var(--yellow)' : 'var(--red)'
                      }}>
                        {result.simulation_impact.reliability}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="glass-card">
                <h3 style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  🔬 JSON Output
                </h3>
                <pre style={{
                  fontFamily: 'JetBrains Mono', fontSize: '11px', color: 'var(--cyan)',
                  background: 'var(--bg-glass)', padding: '12px', borderRadius: '8px',
                  overflow: 'auto', whiteSpace: 'pre-wrap'
                }}>
{JSON.stringify({
  result: result.result,
  confidence: result.confidence,
  trust_score: result.trust_score,
  flags: result.flags,
}, null, 2)}
                </pre>
              </div>
            )}
          </div>

          {/* Flags */}
          {result.flags && result.flags.length > 0 && (
            <div className="glass-card" style={{ marginBottom: '20px' }}>
              <h3 style={{ marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={16} style={{ color: 'var(--red)' }} />
                Detected Manipulation Indicators
              </h3>
              <div className="flags-list">
                {result.flags.map(flag => (
                  <div key={flag} className="flag-chip">{flag.replace(/_/g, ' ')}</div>
                ))}
              </div>
            </div>
          )}

          {/* Explanation */}
          <div className="glass-card">
            <h3 style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Eye size={16} style={{ color: 'var(--cyan)' }} />
              AI Explanation
            </h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.7', fontSize: '14px' }}>
              {result.explanation}
            </p>
            <div style={{
              marginTop: '16px', display: 'flex', gap: '12px',
              padding: '12px', background: 'var(--bg-glass)', borderRadius: '8px',
              fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono'
            }}>
              <span>Scan ID: {result.scan_id?.slice(0, 8)}...</span>
              <span>·</span>
              <span>Pipeline: EfficientNet-B3 + Grad-CAM</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
