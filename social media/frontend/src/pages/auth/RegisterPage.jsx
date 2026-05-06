import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import { UserPlus, Mail, Lock, User } from 'lucide-react';

export default function RegisterPage() {
  const [form, setForm] = useState({ email: '', username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form.email, form.username, form.password);
      toast.success('Account created. Welcome aboard.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err?.detail || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-bg-glow" style={{ background: 'var(--purple)', top: '-200px', right: '-200px' }} />
      <div className="login-bg-glow" style={{ background: 'var(--cyan)', bottom: '-200px', left: '-200px' }} />

      <div className="login-card fade-in">
        <div className="login-logo">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
            <div style={{
              width: '56px', height: '56px',
              background: 'linear-gradient(135deg, var(--purple), var(--cyan))',
              borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px'
            }}>🛡️</div>
          </div>
          <h1 className="login-title" style={{
            background: 'linear-gradient(135deg, var(--purple), var(--cyan))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text'
          }}>Request Access</h1>
          <p className="login-subtitle">Create your analyst account</p>
        </div>

        <form onSubmit={handleSubmit}>
          {[
            { key: 'email', label: 'Email Address', type: 'email', icon: Mail, placeholder: 'your@email.com' },
            { key: 'username', label: 'Username', type: 'text', icon: User, placeholder: 'analyst_001' },
            { key: 'password', label: 'Password', type: 'password', icon: Lock, placeholder: 'Min 8 characters' },
          ].map(({ key, label, type, icon: Icon, placeholder }) => (
            <div className="form-group" key={key}>
              <label className="form-label">{label}</label>
              <div style={{ position: 'relative' }}>
                <Icon size={16} style={{
                  position: 'absolute', left: '14px', top: '50%',
                  transform: 'translateY(-50%)', color: 'var(--text-muted)'
                }} />
                <input
                  className="form-input"
                  type={type}
                  value={form[key]}
                  onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                  placeholder={placeholder}
                  style={{ paddingLeft: '40px' }}
                  required
                />
              </div>
            </div>
          ))}

          <button
            className="btn btn-primary"
            type="submit"
            disabled={loading}
            style={{ width: '100%', justifyContent: 'center', marginBottom: '16px' }}
          >
            {loading ? <><span className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} /> Creating...</>
                     : <><UserPlus size={16} /> Create Account</>}
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)' }}>
          Already have access?{' '}
          <Link to="/login" style={{ color: 'var(--cyan)', textDecoration: 'none', fontWeight: 600 }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
