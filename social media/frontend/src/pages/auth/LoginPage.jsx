import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import { Shield, Mail, Lock, Eye, EyeOff, Zap, Key } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // MFA States
  const [showMfa, setShowMfa] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleInitialSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }
    // Generate mock MFA code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedCode(code);
    setShowMfa(true);
    
    // Show code in browser toast
    toast((t) => (
      <div>
        <b>Your MFA Code:</b> <span style={{fontSize: '18px', color: 'var(--cyan)', letterSpacing: '2px'}}>{code}</span>
        <br/>
        <small style={{color: 'var(--text-muted)'}}>(Demo mode: displayed in browser only)</small>
      </div>
    ), { duration: 8000, icon: '🔐' });
  };

  const handleMfaSubmit = async (e) => {
    e.preventDefault();
    if (mfaCode !== generatedCode) {
      toast.error('Invalid MFA code');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      toast.success('MFA Verified. Access granted.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err?.detail || 'Authentication failed. Check credentials.');
      // Back to login if credentials invalid
      setShowMfa(false);
      setMfaCode('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Background glows */}
      <div className="login-bg-glow" style={{
        background: 'var(--cyan)',
        top: '-200px', left: '-200px'
      }} />
      <div className="login-bg-glow" style={{
        background: 'var(--purple)',
        bottom: '-200px', right: '-200px'
      }} />

      <div className="login-card fade-in">
        {/* Logo */}
        <div className="login-logo">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
            <div style={{
              width: '56px', height: '56px',
              background: 'linear-gradient(135deg, var(--cyan), var(--purple))',
              borderRadius: '16px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '26px', boxShadow: 'var(--shadow-cyan)'
            }}>
              {showMfa ? '🔐' : '🛡️'}
            </div>
          </div>
          <h1 className="login-title" style={{
            background: 'linear-gradient(135deg, var(--cyan), var(--purple))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>
            DeepShield AI
          </h1>
          <p className="login-subtitle">
            {showMfa ? 'Multi-Factor Authentication' : 'Deepfake Detection & Intelligence Platform'}
          </p>
        </div>

        {!showMfa ? (
          <form onSubmit={handleInitialSubmit} className="fade-in">
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{
                  position: 'absolute', left: '14px', top: '50%',
                  transform: 'translateY(-50%)', color: 'var(--text-muted)'
                }} />
                <input
                  className="form-input"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="analyst@deepshield.ai"
                  style={{ paddingLeft: '40px' }}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{
                  position: 'absolute', left: '14px', top: '50%',
                  transform: 'translateY(-50%)', color: 'var(--text-muted)'
                }} />
                <input
                  className="form-input"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter password"
                  style={{ paddingLeft: '40px', paddingRight: '40px' }}
                  required
                />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{
                  position: 'absolute', right: '14px', top: '50%',
                  transform: 'translateY(-50%)', background: 'none', border: 'none',
                  color: 'var(--text-muted)', cursor: 'pointer'
                }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              className="btn btn-primary"
              type="submit"
              disabled={loading}
              style={{ width: '100%', justifyContent: 'center', marginBottom: '16px' }}
            >
              <Shield size={16} />
              Continue Securely
            </button>
          </form>
        ) : (
          <form onSubmit={handleMfaSubmit} className="fade-in">
            <div style={{ textAlign: 'center', marginBottom: '20px', color: 'var(--text-secondary)', fontSize: '14px' }}>
              We've sent a 6-digit code. Please enter it below.
            </div>
            
            <div className="form-group">
              <label className="form-label">6-Digit MFA Code</label>
              <div style={{ position: 'relative' }}>
                <Key size={16} style={{
                  position: 'absolute', left: '14px', top: '50%',
                  transform: 'translateY(-50%)', color: 'var(--text-muted)'
                }} />
                <input
                  className="form-input"
                  type="text"
                  maxLength={6}
                  value={mfaCode}
                  onChange={e => setMfaCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  style={{ 
                    paddingLeft: '40px', 
                    letterSpacing: '8px', 
                    fontSize: '18px',
                    textAlign: 'center',
                    fontWeight: 'bold'
                  }}
                  required
                />
              </div>
            </div>

            <button
              className="btn btn-primary"
              type="submit"
              disabled={loading || mfaCode.length !== 6}
              style={{ width: '100%', justifyContent: 'center', marginBottom: '16px' }}
            >
              {loading ? (
                <>
                  <span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                  Verifying...
                </>
              ) : (
                <>
                  <Shield size={16} />
                  Verify & Access System
                </>
              )}
            </button>
            
            <button
              type="button"
              onClick={() => {
                setShowMfa(false);
                setMfaCode('');
              }}
              style={{
                width: '100%', background: 'none', border: 'none',
                color: 'var(--text-muted)', cursor: 'pointer', fontSize: '13px',
                padding: '8px'
              }}
            >
              Back to Login
            </button>
          </form>
        )}

        <div style={{
          textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)',
          display: 'flex', flexDirection: 'column', gap: '8px'
        }}>
          {!showMfa && (
            <span>
              New analyst?{' '}
              <Link to="/register" style={{ color: 'var(--cyan)', textDecoration: 'none', fontWeight: 600 }}>
                Request Access
              </Link>
            </span>
          )}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            justifyContent: 'center', color: 'var(--green)', fontSize: '12px',
            marginTop: showMfa ? '16px' : '0'
          }}>
            <span className="status-dot status-online" />
            System Online · All Models Active
          </div>
        </div>
      </div>
    </div>
  );
}
