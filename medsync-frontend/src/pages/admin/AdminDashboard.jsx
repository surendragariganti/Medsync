import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import MetricCard from '../../components/common/MetricCard';
import Badge from '../../components/common/Badge';
import { getDoctors } from '../../services/doctorService';
import { countPatients, getBedSummary } from '../../services/patientService';
import { countToday } from '../../services/appointmentService';

// ── Sidebar definition (shared across admin pages) ──────────────────────────
export const adminSidebar = [
  {
    links: [
      { to: '/admin', end: true, label: 'Dashboard', icon: <GridIcon /> },
      { to: '/admin/doctors', label: 'Doctors', icon: <HeartIcon /> },
      { to: '/admin/patients', label: 'Patients', icon: <UsersIcon /> },
      { to: '/admin/appointments', label: 'Appointments', icon: <CalIcon /> },
    ],
  },
  {
    label: 'System',
    links: [
      { to: '/admin/settings', label: 'Settings', icon: <SettingsIcon /> },
    ],
  },
];

// ── Department load data (static preview) ────────────────────────────────────
const DEPT_LOAD = [
  { l: 'Cardiology', v: 18, pct: 90 },
  { l: 'Orthopaedics', v: 14, pct: 70 },
  { l: 'Dermatology', v: 10, pct: 50 },
  { l: 'Neurology', v: 4, pct: 20 },
  { l: 'General OPD', v: 12, pct: 60 },
];

// ── Component ────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [metrics, setMetrics] = useState({
    doctors: 0,
    patients: 0,
    beds: {},
    appointments: 0,
  });

  useEffect(() => {
    // Doctors roster preview (first 4)
    getDoctors()
      .then((r) => setDoctors(r.data.slice(0, 4)))
      .catch(() => {});

    // Patient count
    countPatients()
      .then((r) => setMetrics((m) => ({ ...m, patients: r.data.total ?? r.data.count ?? 0 })))
      .catch(() => {});

    // Today's appointment count
    countToday()
      .then((r) => setMetrics((m) => ({ ...m, appointments: r.data.count ?? 0 })))
      .catch(() => {});

    // Bed summary
    getBedSummary()
      .then((r) => setMetrics((m) => ({ ...m, beds: r.data })))
      .catch(() => {});

    // Active doctor count
    getDoctors('ACTIVE')
      .then((r) => setMetrics((m) => ({ ...m, doctors: r.data.length })))
      .catch(() => {});
  }, []);

  const occupancy =
    metrics.beds.total
      ? Math.round((metrics.beds.occupied / metrics.beds.total) * 100)
      : 0;

  return (
    <Layout sidebarItems={adminSidebar}>
      {/* Page header */}
      <div className="flex justify-between items-start mb-5">
        <div>
          <h1 className="text-xl font-bold text-n800 tracking-tight">Admin dashboard</h1>
          <p className="text-sm text-n500 mt-0.5">
            Hospital overview · {new Date().toDateString()}
          </p>
        </div>
        <button
          className="btn btn-primary text-sm"
          onClick={() => navigate('/admin/doctors')}
        >
          <svg
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add doctor
        </button>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        <MetricCard
          value={metrics.doctors}
          label="Active doctors"
          delta="2 this month"
          iconBg="bg-p50 text-p500"
          icon={
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
            </svg>
          }
        />
        <MetricCard
          value={metrics.patients}
          label="Total patients"
          delta="18 vs yesterday"
          iconBg="bg-green-50 text-green-600"
          icon={
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          }
        />
        <MetricCard
          value={`${occupancy}%`}
          label="Bed occupancy"
          delta="5% this week"
          deltaType="down"
          iconBg="bg-yellow-50 text-yellow-600"
          icon={
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            </svg>
          }
        />
        <MetricCard
          value={metrics.appointments}
          label="Appointments today"
          delta="6 vs yesterday"
          iconBg="bg-blue-50 text-blue-600"
          icon={
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          }
        />
      </div>

      {/* Main two-column grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Doctors roster table */}
        <div className="card mb-0">
          <div className="flex justify-between items-center mb-4">
            <span className="card-title">Doctors roster</span>
            <button
              className="btn btn-secondary text-xs py-1 px-2.5"
              onClick={() => navigate('/admin/doctors')}
            >
              View all
            </button>
          </div>
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {['Name', 'Specialisation', 'Status'].map((h) => (
                  <th
                    key={h}
                    className="text-left text-xs font-semibold text-n500 pb-2 border-b border-n200"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {doctors.map((d) => (
                <tr key={d.id} className="border-b border-n100 last:border-0">
                  <td className="py-2.5 pr-3 text-sm font-medium text-n800">
                    {d.fullName || `${d.firstName ?? ''} ${d.lastName ?? ''}`.trim()}
                  </td>
                  <td className="py-2.5 pr-3 text-sm text-n600">{d.specialisation}</td>
                  <td className="py-2.5">
                    <Badge status={d.status} />
                  </td>
                </tr>
              ))}
              {doctors.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-6 text-center text-sm text-n400">
                    Loading doctors…
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-3">
          {/* Dept load chart */}
          <div className="card mb-0">
            <div className="card-title mb-4">Dept load today</div>
            {DEPT_LOAD.map((b) => (
              <div key={b.l} className="flex items-center gap-2.5 mb-2 last:mb-0">
                <div className="text-xs text-n500 w-24 text-right flex-shrink-0">{b.l}</div>
                <div className="flex-1 h-2 bg-n100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-p400 rounded-full transition-all duration-500"
                    style={{ width: `${b.pct}%` }}
                  />
                </div>
                <div className="text-xs text-n400 w-5 font-mono text-right">{b.v}</div>
              </div>
            ))}
          </div>

          {/* Bed summary */}
          <div className="card mb-0">
            <div className="flex justify-between items-center mb-3">
              <span className="card-title">Bed summary</span>
              <span className="badge badge-info">Live</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { l: 'Free', v: metrics.beds.free ?? 0, cls: 'text-green-600' },
                { l: 'Occupied', v: metrics.beds.occupied ?? 0, cls: 'text-red-500' },
                { l: 'Reserved', v: metrics.beds.reserved ?? 0, cls: 'text-yellow-600' },
                { l: 'Total', v: metrics.beds.total ?? 0, cls: 'text-n600' },
              ].map((s) => (
                <div key={s.l} className="bg-n50 rounded-lg p-2.5 border border-n200">
                  <div className={`text-lg font-bold ${s.cls}`}>{s.v}</div>
                  <div className="text-xs text-n500">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

// ── Icon sub-components ───────────────────────────────────────────────────────
function GridIcon() {
  return (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
    </svg>
  );
}

function CalIcon() {
  return (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}
