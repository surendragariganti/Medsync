import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { docSidebar } from './DoctorDashboard';
import { getPatients } from '../../services/patientService';
import { getDoctors } from '../../services/doctorService';
import { generateSummary } from '../../services/dischargeService';
import { useAuth } from '../../context/AuthContext';

export default function DoctorDischargePage() {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [form, setForm] = useState({
    patientId: '', admissionDate: '', dischargeDate: new Date().toISOString().slice(0, 10),
    diagnosis: '', treatment: '',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getPatients().then((r) => setPatients(Array.isArray(r.data) ? r.data : r.data.patients ?? [])).catch(() => {});
    getDoctors().then((r) => {
      const docs = Array.isArray(r.data) ? r.data : [];
      if (docs.length > 0) setDoctorId(docs[0].id);
    }).catch(() => {});
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const selectedPatient = patients.find((p) => p.id === form.patientId);
      const patientName = selectedPatient
        ? `${selectedPatient.firstName ?? ''} ${selectedPatient.lastName ?? ''}`.trim()
        : '';
      const patientCode = selectedPatient?.patientCode ?? '';
      const res = await generateSummary({ ...form, doctorId, patientName, patientCode });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate summary.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout sidebarItems={docSidebar}>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-n800 tracking-tight">Discharge summary</h1>
        <p className="text-sm text-n500 mt-0.5">Generate AI-assisted discharge summary and PDF</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <form onSubmit={handleSubmit} className="card mb-0 flex flex-col gap-3">
          <div className="card-title">Patient details</div>

          <div>
            <label className="form-label">Patient</label>
            <select className="form-input text-sm w-full" value={form.patientId} onChange={(e) => set('patientId', e.target.value)} required>
              <option value="">Select patient…</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.patientCode})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="form-label">Admission date</label>
              <input type="date" className="form-input text-sm w-full" value={form.admissionDate} onChange={(e) => set('admissionDate', e.target.value)} required />
            </div>
            <div>
              <label className="form-label">Discharge date</label>
              <input type="date" className="form-input text-sm w-full" value={form.dischargeDate} onChange={(e) => set('dischargeDate', e.target.value)} required />
            </div>
          </div>

          <div>
            <label className="form-label">Diagnosis</label>
            <input type="text" className="form-input text-sm w-full" placeholder="e.g. Type 2 Diabetes Mellitus" value={form.diagnosis} onChange={(e) => set('diagnosis', e.target.value)} required />
          </div>

          <div>
            <label className="form-label">Treatment summary</label>
            <textarea rows={4} className="form-input text-sm w-full resize-none" placeholder="Medications prescribed, procedures, instructions…" value={form.treatment} onChange={(e) => set('treatment', e.target.value)} required />
          </div>

          {error && <div className="text-sm text-red-500">{error}</div>}

          <button type="submit" disabled={loading} className="btn btn-primary text-sm">
            {loading ? 'Generating…' : 'Generate summary & PDF'}
          </button>
        </form>

        <div className="card mb-0">
          {result ? (
            <>
              <div className="card-title mb-3">Generated summary</div>
              <div className="space-y-2 text-sm text-n700 mb-4">
                <div><span className="font-semibold text-n800">Diagnosis:</span> {result.diagnosis}</div>
                <div><span className="font-semibold text-n800">Treatment:</span> {result.treatment}</div>
                {result.aiDietPlan && (
                  <div className="mt-3 p-3 bg-p50 rounded-lg border border-p200">
                    <div className="text-xs font-semibold text-p600 uppercase tracking-wider mb-1">AI Diet Plan</div>
                    <p className="text-sm text-n700 whitespace-pre-line">{result.aiDietPlan}</p>
                  </div>
                )}
              </div>
              {result.pdfUrl && (
                <a
                  href={result.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary text-sm inline-flex items-center gap-2"
                >
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                  Download PDF
                </a>
              )}
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-full bg-n100 flex items-center justify-center mb-3">
                <svg width="22" height="22" fill="none" stroke="#8492A6" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
                </svg>
              </div>
              <div className="text-sm font-medium text-n600">Fill in the form to generate a summary</div>
              <div className="text-xs text-n400 mt-1">AI will create a diet plan + downloadable PDF</div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
