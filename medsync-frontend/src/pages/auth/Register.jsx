import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../../services/authService';

const ROLES = ['ADMIN', 'DOCTOR', 'RECEPTIONIST'];

const roleColors = {
  ADMIN:        { bg: 'rgba(242,78,51,.15)',   border: 'rgba(242,78,51,.25)',   text: '#FF8C77' },
  DOCTOR:       { bg: 'rgba(22,163,74,.15)',   border: 'rgba(22,163,74,.25)',   text: '#4ADE80' },
  RECEPTIONIST: { bg: 'rgba(0,168,168,.15)',   border: 'rgba(0,168,168,.25)',   text: '#3DBFBF' },
};

export default function Register() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');
  const [role, setRole]         = useState('ADMIN');
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      await register(email, password, role);
      setSuccess('Account created! Redirecting to sign in…');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '11px 14px',
    border: '1px solid rgba(255,255,255,.12)',
    borderRadius: '8px',
    background: 'rgba(255,255,255,.06)',
    color: '#fff',
    fontFamily: 'inherit',
    fontSize: '13px',
    outline: 'none',
    boxSizing: 'border-box',
  };

  const labelStyle = {
    display: 'block',
    fontSize: '12px',
    fontWeight: '500',
    color: 'rgba(255,255,255,.55)',
    marginBottom: '6px',
  };

  return (
    <div
      style={{
        width: '100vw',
        height: '100vh',
        background: '#060F21',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}
    >
      {/* Grid background */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(0,168,168,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(0,168,168,.04) 1px,transparent 1px)',
          backgroundSize: '48px 48px',
          pointerEvents: 'none',
        }}
      />
      {/* Glow */}
      <div
        style={{
          position: 'absolute',
          bottom: '-120px',
          right: '-120px',
          width: '480px',
          height: '480px',
          background: 'radial-gradient(circle, rgba(0,168,168,.07) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ width: '440px', zIndex: 1 }}>
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '36px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: '#00A8A8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width="24" height="24" fill="none" stroke="#fff" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </div>
          <span style={{ fontSize: '22px', fontWeight: '700', color: '#fff', letterSpacing: '-.02em' }}>
            MedSync
          </span>
        </div>

        <div style={{ fontSize: '26px', fontWeight: '700', color: '#fff', letterSpacing: '-.03em', marginBottom: '6px' }}>
          Create account
        </div>
        <div style={{ fontSize: '14px', color: 'rgba(255,255,255,.40)', marginBottom: '28px' }}>
          Register a new hospital staff account
        </div>

        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div style={{ marginBottom: '14px' }}>
            <label style={labelStyle}>Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@medsync.hospital"
              required
              style={inputStyle}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: '14px' }}>
            <label style={labelStyle}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 6 characters"
              required
              style={inputStyle}
            />
          </div>

          {/* Confirm Password */}
          <div style={{ marginBottom: '20px' }}>
            <label style={labelStyle}>Confirm password</label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Repeat password"
              required
              style={inputStyle}
            />
          </div>

          {/* Role selector */}
          <div style={{ marginBottom: '24px' }}>
            <label style={labelStyle}>Role</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {ROLES.map((r) => {
                const c = roleColors[r];
                const active = role === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    style={{
                      flex: 1,
                      padding: '10px 8px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      background: active ? c.bg : 'rgba(255,255,255,.04)',
                      color: active ? c.text : 'rgba(255,255,255,.35)',
                      border: active ? `1px solid ${c.border}` : '1px solid rgba(255,255,255,.08)',
                      transition: 'all 0.15s',
                    }}
                  >
                    {r.charAt(0) + r.slice(1).toLowerCase()}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div style={{ color: '#FF8C77', fontSize: '13px', marginBottom: '12px' }}>{error}</div>
          )}
          {success && (
            <div style={{ color: '#4ADE80', fontSize: '13px', marginBottom: '12px' }}>{success}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px',
              background: loading ? '#006868' : '#008C8C',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit',
              transition: 'background 0.15s',
            }}
          >
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        {/* Link to login */}
        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: 'rgba(255,255,255,.35)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#3DBFBF', textDecoration: 'none', fontWeight: '500' }}>
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
