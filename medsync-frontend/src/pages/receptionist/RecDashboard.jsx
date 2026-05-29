import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import MetricCard from '../../components/common/MetricCard';
import { countPatients, getBedSummary } from '../../services/patientService';
import { countToday, getAppointments } from '../../services/appointmentService';

// ── Sidebar ───────────────────────────────────────────────────────────────────
export const recSidebar = [
  {
    links: [
      { to: '/receptionist',             end: true, label: 'Dashboard',         icon: <GridIcon /> },
      { to: '/receptionist/register',              label: 'Register patient',   icon: <AddUserIcon /> },
      { to: '/receptionist/appointments',          label: 'Book appointment',   icon: <CalIcon /> },
      { to: '/receptionist/beds',                  label: 'Bed management',     icon: <BedIcon /> },
      { to: '/receptionist/discharge',             label: 'Discharge summary',  icon: <DocIcon /> },
    ],
  },
];

// ── Quick-nav cards ───────────────────────────────────────────────────────────
const NAV_CARDS = [
  {
    to: '/receptionist/register',
    title: 'Register patient',
    desc: 'Add a new patient to the system',
    iconBg: 'bg-p50',
    iconColor: 'text-p500',
    icon: <AddUserIcon size={22} />,
  },
  {
    to: '/receptionist/appointments',
    title: 'Book appointment',
    desc: 'Schedule a patient consultation',
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    icon: <CalIcon size={22} />,
  },
  {
    to: '/receptionist/beds',
    title: 'Bed management',
    desc: 'Assign, release or update beds',
    iconBg: 'bg-yellow-50',
    iconColor: 'text-yellow-600',
    icon: <BedIcon size={22} />,
  },
  {
    to: '/receptionist/discharge',
    title: 'Discharge summary',
    desc: 'Generate and view discharge records',
    iconBg: 'bg-purple-50',
    iconColor: 'text-purple-600',
    icon: <DocIcon size={22} />,
  },
];

// ── Component ─────────────────────────────────────────────────────────────────
export default function RecDashboard() {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState({ patients: 0, appointments: 0, beds: {} });
  const [todayAppts, setTodayAppts] = useState([]);
  const [loadingAppts, setLoadingAppts] = useState(true);

  useEffect(() => {
    countPatients()
      .then((r) => setMetrics((m) => ({ ...m, patients: r.data.total ?? r.data.count ?? 0 })))
      .catch(() => {});

    countToday()
      .then((r) => setMetrics((m) => ({ ...m, appointments: r.data.count ?? 0 })))
      .catch(() => {});

    getBedSummary()
      .then((r) => setMetrics((m) => ({ ...m, beds: r.data })))
      .catch(() => {});

    // Today's appointments preview
    const today = new Date().toISOString().slice(0, 10);
    getAppointments({ date: today })
      .then((r) => {
        const list = Array.isArray(r.data) ? r.data : r.data.appointments ?? [];
        setTodayAppts(list.slice(0, 8));
      })
      .catch(() => {})
      .finally(() => setLoadingAppts(false));
  }, []);

  const occupancy = metrics.beds.total
    ? Math.round(((metrics.beds.occupied ?? 0) / metrics.beds.total) * 100)
    : 0;

  return (
    <Layout sidebarItems={recSidebar}>
      {/* Header */}
      <div className="flex justify-between items-start mb-5">
        <div>
          <h1 className="text-xl font-bold text-n800 tracking-tight">Receptionist dashboard</h1>
          <p className="text-sm text-n500 mt-0.5">
            Welcome back · {new Date().toDateString()}
          </p>
        </div>
        <button className="btn btn-primary text-sm" onClick={() => navigate('/receptionist/register')}>
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Register patient
        </button>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        <MetricCard
          value={metrics.patients}
          label="Total patients"
          iconBg="bg-p50 text-p500"
          icon={<svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>}
        />
        <MetricCard
          value={metrics.appointments}
          label="Appointments today"
          iconBg="bg-blue-50 text-blue-600"
          icon={<svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>}
        />
        <MetricCard
          value={metrics.beds.free ?? 0}
          label="Beds available"
          iconBg="bg-green-50 text-green-600"
          icon={<svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M2 9V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4"/><path d="M2 9h20v11H2z"/><path d="M6 9v5"/></svg>}
        />
        <MetricCard
          value={`${occupancy}%`}
          label="Bed occupancy"
          iconBg="bg-yellow-50 text-yellow-600"
          icon={<svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>}
        />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        {/* Quick navigation */}
        <div className="card mb-0">
          <div className="card-title mb-4">Quick actions</div>
          <div className="grid grid-cols-2 gap-2.5">
            {NAV_CARDS.map((c) => (
              <button
                key={c.to}
                type="button"
                onClick={() => navigate(c.to)}
                className="flex items-start gap-3 p-3 rounded-lg border border-n200 hover:border-p300 hover:bg-p50 transition-colors duration-150 text-left"
              >
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${c.iconBg} ${c.iconColor}`}>
                  {c.icon}
                </div>
                <div>
                  <div className="text-sm font-semibold text-n800">{c.title}</div>
                  <div className="text-xs text-n500 mt-0.5 leading-tight">{c.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Bed summary */}
        <div className="card mb-0">
          <div className="flex justify-between items-center mb-3">
            <span className="card-title">Bed summary</span>
            <span className="badge badge-info">Live</span>
          </div>
          <div className="grid grid-cols-2 gap-2 mb-4">
            {[
              { l: 'Free',        v: metrics.beds.free       ?? 0, cls: 'text-green-600',  bg: 'bg-green-50' },
              { l: 'Occupied',    v: metrics.beds.occupied   ?? 0, cls: 'text-red-500',    bg: 'bg-red-50' },
              { l: 'Reserved',    v: metrics.beds.reserved   ?? 0, cls: 'text-yellow-600', bg: 'bg-yellow-50' },
              { l: 'Maintenance', v: metrics.beds.maintenance ?? 0, cls: 'text-n500',      bg: 'bg-n100' },
            ].map((s) => (
              <div key={s.l} className={`rounded-lg p-3 border border-n200 ${s.bg}`}>
                <div className={`text-2xl font-bold ${s.cls}`}>{s.v}</div>
                <div className="text-xs text-n500 mt-0.5">{s.l}</div>
              </div>
            ))}
          </div>
          {/* Occupancy bar */}
          <div>
            <div className="flex justify-between text-xs text-n500 mb-1">
              <span>Occupancy rate</span>
              <span className="font-semibold text-n700">{occupancy}%</span>
            </div>
            <div className="h-2 bg-n100 rounded-full overflow-hidden">
              <div
                className="h-full bg-p500 rounded-full transition-all duration-700"
                style={{ width: `${occupancy}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Today's appointments table */}
      <div className="card mb-0">
        <div className="flex justify-between items-center mb-4">
          <span className="card-title">Today's appointments</span>
          <button
            className="btn btn-secondary text-xs py-1 px-2.5"
            onClick={() => navigate('/receptionist/appointments')}
          >
            View all
          </button>
        </div>
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {['Patient', 'Doctor', 'Time', 'Reason', 'Status'].map((h) => (
                <th key={h} className="text-left text-xs font-semibold text-n500 pb-2 border-b border-n200 pr-4">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loadingAppts ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-sm text-n400">
                  <svg className="animate-spin mx-auto mb-1" width="18" height="18" fill="none" stroke="#008C8C" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                  </svg>
                  Loading…
                </td>
              </tr>
            ) : todayAppts.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-sm text-n400">
                  No appointments scheduled for today.
                </td>
              </tr>
            ) : (
              todayAppts.map((a) => (
                <tr key={a.id} className="border-b border-n100 last:border-0 hover:bg-n50">
                  <td className="py-2.5 pr-4 text-sm font-medium text-n800">
                    {a.patientName ?? a.patient?.firstName ?? '—'}
                  </td>
                  <td className="py-2.5 pr-4 text-sm text-n600">
                    {a.doctorName ?? a.doctor?.firstName ?? '—'}
                  </td>
                  <td className="py-2.5 pr-4 text-sm text-n600 font-mono">
                    {a.time ?? a.appointmentTime ?? '—'}
                  </td>
                  <td className="py-2.5 pr-4 text-sm text-n600 max-w-xs truncate">
                    {a.reason ?? '—'}
                  </td>
                  <td className="py-2.5">
                    <StatusBadge status={a.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}

// ── Inline status badge ───────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    SCHEDULED:   'badge-navy',
    IN_PROGRESS: 'badge-info',
    DONE:        'badge-success',
    CANCELLED:   'badge-danger',
  };
  return (
    <span className={`badge ${map[status] || 'badge-navy'}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current inline-block" />
      {status ?? 'SCHEDULED'}
    </span>
  );
}

// ── Icons ─────────────────────────────────────────────────────────────────────
function GridIcon() {
  return (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
      <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
    </svg>
  );
}
function AddUserIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="8.5" cy="7" r="4"/>
      <line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/>
    </svg>
  );
}
function CalIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="4" width="18" height="18" rx="2"/>
      <line x1="16" y1="2" x2="16" y2="6"/>
      <line x1="8" y1="2" x2="8" y2="6"/>
      <line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  );
}
function BedIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M2 9V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4"/>
      <path d="M2 9h20v11H2z"/>
      <path d="M6 9v5"/>
    </svg>
  );
}
function DocIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="16" y1="13" x2="8" y2="13"/>
      <line x1="16" y1="17" x2="8" y2="17"/>
      <polyline points="10 9 9 9 8 9"/>
    </svg>
  );
}
