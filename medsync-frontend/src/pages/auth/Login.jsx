import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { login } from '../../services/authService';

export default function Login() {
  const [email, setEmail] = useState('admin@medsync.hospital');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await login(email, password);
      const role = signIn(res.data.token);
      const routes = { ADMIN: '/admin', DOCTOR: '/doctor', RECEPTIONIST: '/receptionist' };
      navigate(routes[role] || '/admin');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const setRole = (r) => {
    const creds = {
      ADMIN: ['admin@medsync.hospital', 'password123'],
      DOCTOR: ['doctor@medsync.hospital', 'password123'],
      RECEPTIONIST: ['receptionist@medsync.hospital', 'password123'],
    };
    setEmail(creds[r][0]);
    setPassword(creds[r][1]);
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
      {/* Grid background decoration */}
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

      {/* Glow accent top-left */}
      <div
        style={{
          position: 'absolute',
          top: '-120px',
          left: '-120px',
          width: '480px',
          height: '480px',
          background: 'radial-gradient(circle, rgba(0,168,168,.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: '40px', zIndex: 1 }}>
        {/* Left panel — login form */}
        <div style={{ width: '420px' }}>
          {/* Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px' }}>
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

          <div style={{ fontSize: '28px', fontWeight: '700', color: '#fff', letterSpacing: '-.03em', marginBottom: '8px' }}>
            Welcome back
          </div>
          <div style={{ fontSize: '14px', color: 'rgba(255,255,255,.45)', marginBottom: '32px' }}>
            Sign in to your hospital dashboard
          </div>

          <form onSubmit={handleSubmit}>
            {/* Email */}
            <div style={{ marginBottom: '16px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '500',
                  color: 'rgba(255,255,255,.55)',
                  marginBottom: '6px',
                }}
              >
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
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
                }}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: '24px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: '500',
                  color: 'rgba(255,255,255,.55)',
                  marginBottom: '6px',
                }}
              >
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{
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
                }}
              />
            </div>

            {error && (
              <div style={{ color: '#FF8C77', fontSize: '13px', marginBottom: '12px' }}>{error}</div>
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
              {loading ? 'Signing in…' : 'Sign in to MedSync'}
            </button>
          </form>

          {/* Register link */}
          <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: 'rgba(255,255,255,.35)' }}>
            Don&apos;t have an account?{' '}
            <Link to="/register" style={{ color: '#3DBFBF', textDecoration: 'none', fontWeight: '500' }}>
              Create one
            </Link>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', margin: '20px 0 14px' }}>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,.08)' }} />
            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,.25)', whiteSpace: 'nowrap' }}>
              sign in as
            </span>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,.08)' }} />
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {['ADMIN', 'RECEPTIONIST', 'DOCTOR'].map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                type="button"
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  background:
                    r === 'ADMIN'
                      ? 'rgba(242,78,51,.15)'
                      : r === 'RECEPTIONIST'
                      ? 'rgba(0,168,168,.15)'
                      : 'rgba(22,163,74,.15)',
                  color:
                    r === 'ADMIN'
                      ? '#FF8C77'
                      : r === 'RECEPTIONIST'
                      ? '#3DBFBF'
                      : '#4ADE80',
                  border:
                    r === 'ADMIN'
                      ? '1px solid rgba(242,78,51,.2)'
                      : r === 'RECEPTIONIST'
                      ? '1px solid rgba(0,168,168,.2)'
                      : '1px solid rgba(22,163,74,.2)',
                }}
              >
                {r.charAt(0) + r.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Right panel — stats preview */}
        <div
          style={{
            width: '340px',
            padding: '28px',
            background: 'rgba(255,255,255,.03)',
            border: '1px solid rgba(255,255,255,.06)',
            borderRadius: '16px',
          }}
        >
          <div
            style={{
              fontSize: '11px',
              fontWeight: '600',
              letterSpacing: '.07em',
              textTransform: 'uppercase',
              color: '#00A8A8',
              marginBottom: '16px',
            }}
          >
            System overview
          </div>

          {/* Stat grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px',
              marginBottom: '16px',
            }}
          >
            {[
              { v: '1,248', l: 'Total patients', coral: false },
              { v: '48', l: 'Appts today', coral: false },
              { v: '24', l: 'Active doctors', coral: false },
              { v: '78%', l: 'Bed occupancy', coral: true },
            ].map((s, i) => (
              <div
                key={i}
                style={{
                  background: s.coral ? 'rgba(242,78,51,.08)' : 'rgba(0,168,168,.08)',
                  border: s.coral ? '1px solid rgba(242,78,51,.15)' : '1px solid rgba(0,168,168,.15)',
                  borderRadius: '10px',
                  padding: '14px',
                }}
              >
                <div
                  style={{
                    fontSize: '22px',
                    fontWeight: '700',
                    color: s.coral ? '#FF8C77' : '#3DBFBF',
                  }}
                >
                  {s.v}
                </div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,.4)', marginTop: '2px' }}>
                  {s.l}
                </div>
              </div>
            ))}
          </div>

          {/* AI activity */}
          <div
            style={{
              background: 'rgba(255,255,255,.04)',
              borderRadius: '8px',
              padding: '12px',
              border: '1px solid rgba(255,255,255,.06)',
            }}
          >
            <div style={{ fontSize: '11px', color: 'rgba(255,255,255,.4)', marginBottom: '8px' }}>
              AI activity (today)
            </div>
            {[
              '12 diet recommendations generated',
              '5 discharge summaries auto-filled',
              '34 notification emails sent',
            ].map((t, i) => (
              <div key={i} style={{ fontSize: '12px', color: 'rgba(255,255,255,.6)', marginBottom: '4px' }}>
                ✦ {t}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
