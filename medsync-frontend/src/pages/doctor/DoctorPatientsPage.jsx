import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { docSidebar } from './DoctorDashboard';
import { getPatients, getMedicalRecords } from '../../services/patientService';

export default function DoctorPatientsPage() {
  const [patients, setPatients]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState('');
  const [selected, setSelected]       = useState(null);
  const [records, setRecords]         = useState([]);
  const [recLoading, setRecLoading]   = useState(false);

  useEffect(() => {
    getPatients()
      .then((r) => setPatients(Array.isArray(r.data) ? r.data : r.data.patients ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = patients.filter((p) => {
    const q = search.toLowerCase();
    return !q
      || `${p.firstName} ${p.lastName}`.toLowerCase().includes(q)
      || (p.patientCode ?? '').toLowerCase().includes(q);
  });

  const handleSelect = (p) => {
    if (selected?.id === p.id) { setSelected(null); setRecords([]); return; }
    setSelected(p);
    setRecords([]);
    setRecLoading(true);
    getMedicalRecords(p.id)
      .then((r) => setRecords(Array.isArray(r.data) ? r.data : []))
      .catch(() => setRecords([]))
      .finally(() => setRecLoading(false));
  };

  return (
    <Layout sidebarItems={docSidebar}>
      <div className="flex justify-between items-start mb-5">
        <div>
          <h1 className="text-xl font-bold text-n800 tracking-tight">Patient records</h1>
          <p className="text-sm text-n500 mt-0.5">{patients.length} patients in system</p>
        </div>
        <input
          type="text"
          placeholder="Search patients…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="form-input text-sm w-60"
        />
      </div>

      <div className={`grid gap-4 ${selected ? 'grid-cols-[1fr_360px]' : 'grid-cols-1'}`}>
        {/* ── Patient table ── */}
        <div className="card mb-0">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {['Code', 'Name', 'DOB', 'Gender', 'Blood group', 'Phone', 'Conditions'].map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-n500 pb-2 border-b border-n200 pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="py-10 text-center text-sm text-n400">Loading…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="py-10 text-center text-sm text-n400">No patients found.</td></tr>
              ) : (
                filtered.map((p) => {
                  const isActive = selected?.id === p.id;
                  return (
                    <tr
                      key={p.id}
                      onClick={() => handleSelect(p)}
                      className={`border-b border-n100 last:border-0 cursor-pointer transition-colors ${
                        isActive ? 'bg-p50' : 'hover:bg-n50'
                      }`}
                    >
                      <td className="py-2.5 pr-4 text-xs font-mono text-p500">{p.patientCode ?? '—'}</td>
                      <td className="py-2.5 pr-4 text-sm font-medium text-n800">{p.firstName} {p.lastName}</td>
                      <td className="py-2.5 pr-4 text-sm text-n600">{p.dateOfBirth ?? p.dob ?? '—'}</td>
                      <td className="py-2.5 pr-4 text-sm text-n600 capitalize">{p.gender?.toLowerCase() ?? '—'}</td>
                      <td className="py-2.5 pr-4"><span className="badge badge-info">{p.bloodGroup ?? '—'}</span></td>
                      <td className="py-2.5 pr-4 text-sm font-mono text-n600">{p.phone ?? '—'}</td>
                      <td className="py-2.5 text-xs text-n500">
                        {(p.chronicConditions ?? []).join(', ') || '—'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── Medical history panel ── */}
        {selected && (
          <div className="card mb-0 flex flex-col" style={{ minHeight: '300px' }}>
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-sm font-semibold text-n800">
                  {selected.firstName} {selected.lastName}
                </div>
                <div className="text-xs text-n400 font-mono mt-0.5">{selected.patientCode}</div>
              </div>
              <button
                onClick={() => { setSelected(null); setRecords([]); }}
                className="text-n400 hover:text-n700 transition-colors"
              >
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            {/* Patient info chips */}
            <div className="flex flex-wrap gap-1.5 mb-4">
              {[
                selected.bloodGroup && `Blood: ${selected.bloodGroup}`,
                selected.gender && selected.gender,
                selected.phone && selected.phone,
              ].filter(Boolean).map((v) => (
                <span key={v} className="text-xs bg-n100 text-n600 px-2 py-0.5 rounded-full">{v}</span>
              ))}
              {(selected.allergies ?? []).length > 0 && (
                <span className="text-xs bg-red-50 text-red-600 border border-red-100 px-2 py-0.5 rounded-full">
                  Allergies: {selected.allergies.join(', ')}
                </span>
              )}
            </div>

            {/* Medical history heading */}
            <div className="text-xs font-semibold text-n500 uppercase tracking-wider mb-3 border-t border-n100 pt-3">
              Medical history
            </div>

            {recLoading ? (
              <div className="flex-1 flex items-center justify-center text-sm text-n400">Loading records…</div>
            ) : records.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-6">
                <div className="w-10 h-10 rounded-full bg-n100 flex items-center justify-center mb-2">
                  <svg width="18" height="18" fill="none" stroke="#9AAABB" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                  </svg>
                </div>
                <div className="text-sm text-n500">No records yet</div>
                <div className="text-xs text-n400 mt-0.5">Records are added when you complete a consultation</div>
              </div>
            ) : (
              <div className="flex flex-col gap-3 overflow-y-auto" style={{ maxHeight: '520px' }}>
                {records.map((rec) => (
                  <div key={rec.id} className="rounded-lg border border-n200 bg-n50 p-3">
                    {/* Date */}
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-p500">
                        {rec.visitDate ?? rec.createdAt?.slice(0, 10) ?? '—'}
                      </span>
                      <span className="text-xs text-n400">Visit</span>
                    </div>

                    {rec.diagnosis && (
                      <div className="mb-1.5">
                        <div className="text-xs text-n400 mb-0.5">Diagnosis</div>
                        <div className="text-sm text-n800 font-medium">{rec.diagnosis}</div>
                      </div>
                    )}
                    {rec.prescription && (
                      <div className="mb-1.5">
                        <div className="text-xs text-n400 mb-0.5">Prescription</div>
                        <div className="text-sm text-n700">{rec.prescription}</div>
                      </div>
                    )}
                    {rec.notes && (
                      <div>
                        <div className="text-xs text-n400 mb-0.5">Notes</div>
                        <div className="text-xs text-n600 leading-relaxed">{rec.notes}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
