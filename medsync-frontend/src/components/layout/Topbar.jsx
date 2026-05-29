import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const roleColors = {
  ADMIN:        'bg-red-900/20 text-a300',
  RECEPTIONIST: 'bg-p500/20 text-p300',
  DOCTOR:       'bg-green-900/20 text-green-400',
};
const avatarColors = {
  ADMIN:        'bg-a500',
  RECEPTIONIST: 'bg-p500',
  DOCTOR:       'bg-green-600',
};
const roleLabels = {
  ADMIN:        'System Administrator',
  DOCTOR:       'Medical Doctor',
  RECEPTIONIST: 'Front Desk Receptionist',
};

function deriveName(email = '') {
  const prefix = email.split('@')[0] ?? '';
  return prefix
    .split(/[._-]/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export default function Topbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const initials = user?.email?.slice(0, 2).toUpperCase() || 'MS';
  const displayName = deriveName(user?.email);
  const handleLogout = () => { signOut(); navigate('/login'); };

  // Close dropdown when clicking outside
  useEffect(() => {
    function onOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  return (
    <div className="h-14 bg-s800 flex items-center justify-between px-6 flex-shrink-0 relative z-50">
      {/* Brand */}
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-p400 flex items-center justify-center">
          <svg width="18" height="18" fill="none" stroke="#fff" strokeWidth="2.2" viewBox="0 0 24 24">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
          </svg>
        </div>
        <span className="text-base font-bold text-white tracking-tight">MedSync</span>
        <span className="text-xs text-white/30 ml-0.5">Hospital Management</span>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Role badge */}
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider ${roleColors[user?.role] || 'bg-n700 text-n300'}`}>
          {user?.role}
        </span>

        {/* Profile avatar + dropdown */}
        <div ref={ref} className="relative">
          <button
            onClick={() => setOpen((o) => !o)}
            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white transition-opacity hover:opacity-80 ${avatarColors[user?.role] || 'bg-s500'}`}
            title="View profile"
          >
            {initials}
          </button>

          {open && (
            <div
              style={{
                position: 'absolute',
                top: '44px',
                right: 0,
                width: '260px',
                background: '#0D1B33',
                border: '1px solid rgba(255,255,255,.10)',
                borderRadius: '12px',
                boxShadow: '0 16px 40px rgba(0,0,0,.45)',
                overflow: 'hidden',
              }}
            >
              {/* Profile header */}
              <div style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,.07)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '50%',
                      background: avatarColors[user?.role] === 'bg-a500' ? '#F24E33'
                        : avatarColors[user?.role] === 'bg-green-600' ? '#16a34a'
                        : '#008C8C',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '16px',
                      fontWeight: '700',
                      color: '#fff',
                      flexShrink: 0,
                    }}
                  >
                    {initials}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {displayName}
                    </div>
                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,.45)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {user?.email}
                    </div>
                  </div>
                </div>

                {/* Role pill */}
                <div style={{ marginTop: '10px' }}>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: '600',
                    padding: '3px 10px',
                    borderRadius: '20px',
                    background: 'rgba(0,168,168,.15)',
                    color: '#3DBFBF',
                    border: '1px solid rgba(0,168,168,.25)',
                    letterSpacing: '.04em',
                  }}>
                    {roleLabels[user?.role] || user?.role}
                  </span>
                </div>
              </div>

              {/* User ID row */}
              <div style={{ padding: '10px 16px', borderBottom: '1px solid rgba(255,255,255,.07)' }}>
                <div style={{ fontSize: '10px', color: 'rgba(255,255,255,.3)', marginBottom: '2px', letterSpacing: '.05em', textTransform: 'uppercase' }}>User ID</div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,.5)', fontFamily: 'monospace', wordBreak: 'break-all' }}>
                  {user?.userId ?? '—'}
                </div>
              </div>

              {/* Sign out */}
              <div style={{ padding: '8px' }}>
                <button
                  onClick={handleLogout}
                  style={{
                    width: '100%',
                    padding: '9px 12px',
                    borderRadius: '8px',
                    background: 'transparent',
                    border: 'none',
                    color: '#FF8C77',
                    fontSize: '13px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontFamily: 'inherit',
                    transition: 'background 0.12s',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(242,78,51,.12)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                    <polyline points="16 17 21 12 16 7"/>
                    <line x1="21" y1="12" x2="9" y2="12"/>
                  </svg>
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
