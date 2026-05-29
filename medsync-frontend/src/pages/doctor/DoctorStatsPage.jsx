import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { docSidebar } from './DoctorDashboard';
import { getToday } from '../../services/appointmentService';

export default function DoctorStatsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getToday()
      .then((r) => setAppointments(Array.isArray(r.data) ? r.data : r.data.appointments ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const counts = appointments.reduce((acc, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1;
    return acc;
  }, {});

  const total = appointments.length || 1;

  const stats = [
    { label: 'Scheduled',   value: counts.SCHEDULED   ?? 0, color: 'bg-blue-500',   bg: 'bg-blue-50',   text: 'text-blue-700' },
    { label: 'In progress', value: counts.IN_PROGRESS ?? 0, color: 'bg-p500',        bg: 'bg-p50',        text: 'text-p600' },
    { label: 'Completed',   value: counts.DONE        ?? 0, color: 'bg-green-500',   bg: 'bg-green-50',  text: 'text-green-700' },
    { label: 'Cancelled',   value: counts.CANCELLED   ?? 0, color: 'bg-red-400',     bg: 'bg-red-50',    text: 'text-red-600' },
  ];

  return (
    <Layout sidebarItems={docSidebar}>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-n800 tracking-tight">My statistics</h1>
        <p className="text-sm text-n500 mt-0.5">Today's appointment overview · {new Date().toDateString()}</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-3 mb-4">
        {stats.map((s) => (
          <div key={s.label} className={`card mb-0 ${s.bg}`}>
            <div className={`text-3xl font-bold ${s.text} mb-1`}>{loading ? '—' : s.value}</div>
            <div className="text-sm text-n600">{s.label}</div>
            <div className="mt-3 h-1.5 bg-white/60 rounded-full overflow-hidden">
              <div className={`h-full ${s.color} rounded-full`} style={{ width: `${Math.round((s.value / total) * 100)}%` }} />
            </div>
          </div>
        ))}
      </div>

      {/* Bar chart */}
      <div className="card mb-0">
        <div className="card-title mb-4">Appointment breakdown</div>
        {stats.map((s) => (
          <div key={s.label} className="flex items-center gap-3 mb-3 last:mb-0">
            <div className="text-sm text-n600 w-28 text-right flex-shrink-0">{s.label}</div>
            <div className="flex-1 h-3 bg-n100 rounded-full overflow-hidden">
              <div
                className={`h-full ${s.color} rounded-full transition-all duration-700`}
                style={{ width: loading ? '0%' : `${Math.round((s.value / total) * 100)}%` }}
              />
            </div>
            <div className="text-sm font-semibold text-n700 w-6 text-right">{loading ? '—' : s.value}</div>
          </div>
        ))}
        <div className="mt-4 pt-3 border-t border-n100 flex justify-between text-xs text-n500">
          <span>Total today: <strong className="text-n800">{loading ? '—' : appointments.length}</strong></span>
          <span>Completion rate: <strong className="text-green-600">{loading ? '—' : `${Math.round(((counts.DONE ?? 0) / total) * 100)}%`}</strong></span>
        </div>
      </div>
    </Layout>
  );
}
