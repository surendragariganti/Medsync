import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { adminSidebar } from './AdminDashboard';
import { getToday, updateStatus } from '../../services/appointmentService';

const STATUS_COLORS = {
  SCHEDULED:   'badge-navy',
  IN_PROGRESS: 'badge-info',
  DONE:        'badge-success',
  CANCELLED:   'badge-danger',
};

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    getToday()
      .then((r) => setAppointments(Array.isArray(r.data) ? r.data : r.data.appointments ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleStatus = async (id, status) => {
    try {
      await updateStatus(id, status);
      load();
    } catch (_) {}
  };

  return (
    <Layout sidebarItems={adminSidebar}>
      <div className="flex justify-between items-start mb-5">
        <div>
          <h1 className="text-xl font-bold text-n800 tracking-tight">Appointments</h1>
          <p className="text-sm text-n500 mt-0.5">Today · {new Date().toDateString()}</p>
        </div>
        <span className="badge badge-info">{appointments.length} total today</span>
      </div>

      <div className="card mb-0">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {['Time', 'Patient', 'Doctor', 'Reason', 'Status', 'Actions'].map((h) => (
                <th key={h} className="text-left text-xs font-semibold text-n500 pb-2 border-b border-n200 pr-4">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="py-10 text-center text-sm text-n400">Loading…</td></tr>
            ) : appointments.length === 0 ? (
              <tr><td colSpan={6} className="py-10 text-center text-sm text-n400">No appointments today.</td></tr>
            ) : (
              appointments.map((a) => (
                <tr key={a.id} className="border-b border-n100 last:border-0 hover:bg-n50">
                  <td className="py-2.5 pr-4 text-sm font-mono text-n600">{a.appointmentTime ?? a.time ?? '—'}</td>
                  <td className="py-2.5 pr-4 text-sm font-medium text-n800">{a.patientName ?? a.patientId ?? '—'}</td>
                  <td className="py-2.5 pr-4 text-sm text-n600">{a.doctorName ?? '—'}</td>
                  <td className="py-2.5 pr-4 text-sm text-n600 max-w-xs truncate">{a.reason ?? '—'}</td>
                  <td className="py-2.5 pr-4">
                    <span className={`badge ${STATUS_COLORS[a.status] ?? 'badge-navy'}`}>{a.status}</span>
                  </td>
                  <td className="py-2.5">
                    <div className="flex gap-1.5">
                      {a.status === 'SCHEDULED' && (
                        <button
                          onClick={() => handleStatus(a.id, 'DONE')}
                          className="text-xs px-2 py-1 rounded bg-green-50 text-green-700 border border-green-200 hover:bg-green-100"
                        >
                          Done
                        </button>
                      )}
                      {a.status !== 'CANCELLED' && a.status !== 'DONE' && (
                        <button
                          onClick={() => handleStatus(a.id, 'CANCELLED')}
                          className="text-xs px-2 py-1 rounded bg-red-50 text-red-600 border border-red-200 hover:bg-red-100"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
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
