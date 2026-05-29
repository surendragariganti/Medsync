import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { adminSidebar } from './AdminDashboard';
import { getPatients } from '../../services/patientService';

export default function AdminPatientsPage() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    getPatients()
      .then((r) => setPatients(Array.isArray(r.data) ? r.data : r.data.patients ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = patients.filter((p) => {
    const q = search.toLowerCase();
    return (
      !q ||
      `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
      (p.patientCode ?? '').toLowerCase().includes(q) ||
      (p.phone ?? '').includes(q)
    );
  });

  return (
    <Layout sidebarItems={adminSidebar}>
      <div className="flex justify-between items-start mb-5">
        <div>
          <h1 className="text-xl font-bold text-n800 tracking-tight">Patients</h1>
          <p className="text-sm text-n500 mt-0.5">All registered patients · {patients.length} total</p>
        </div>
        <input
          type="text"
          placeholder="Search by name, code or phone…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="form-input text-sm w-64"
        />
      </div>

      <div className="card mb-0">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {['Code', 'Name', 'Gender', 'Blood group', 'Phone', 'Doctor', 'Bed'].map((h) => (
                <th key={h} className="text-left text-xs font-semibold text-n500 pb-2 border-b border-n200 pr-4">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-sm text-n400">Loading…</td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-sm text-n400">
                  {search ? 'No patients match your search.' : 'No patients registered yet.'}
                </td>
              </tr>
            ) : (
              filtered.map((p) => (
                <tr key={p.id} className="border-b border-n100 last:border-0 hover:bg-n50">
                  <td className="py-2.5 pr-4 text-xs font-mono text-p500">{p.patientCode ?? '—'}</td>
                  <td className="py-2.5 pr-4 text-sm font-medium text-n800">{p.firstName} {p.lastName}</td>
                  <td className="py-2.5 pr-4 text-sm text-n600">{p.gender ?? '—'}</td>
                  <td className="py-2.5 pr-4">
                    <span className="badge badge-info">{p.bloodGroup ?? '—'}</span>
                  </td>
                  <td className="py-2.5 pr-4 text-sm text-n600 font-mono">{p.phone ?? '—'}</td>
                  <td className="py-2.5 pr-4 text-sm text-n600">{p.assignedDoctorId ? 'Assigned' : '—'}</td>
                  <td className="py-2.5 text-sm text-n600">{p.bedNumber ?? '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
