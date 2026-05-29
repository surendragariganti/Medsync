import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import Layout from '../../components/layout/Layout';
import { getPatients } from '../../services/patientService';
import { getDoctors } from '../../services/doctorService';
import { generateSummary, getAllSummaries } from '../../services/dischargeService';
import { recSidebar } from './RecDashboard';

// ── Mock AI diet plan ─────────────────────────────────────────────────────────
const AI_DIET_TEMPLATE = `• Breakfast: Oatmeal with fresh fruits, low-fat milk and a multivitamin.
• Lunch: Grilled lean protein (chicken/fish), steamed vegetables, 1 cup brown rice.
• Dinner: Vegetable soup, whole-grain bread, small salad with olive oil dressing.
• Snacks: Handful of nuts, fresh fruit, yoghurt (no sugar).
• Hydration: ≥ 2 litres of water daily.
• Avoid: Fried foods, processed sugars, excess salt, alcohol.
• Exercise: 20-30 min light walking daily as tolerated.`;

export default function DischargeSummary() {
  const [patients,       setPatients]       = useState([]);
  const [doctors,        setDoctors]        = useState([]);
  const [recentSummaries, setRecentSummaries] = useState([]);
  const [loadingRecent,  setLoadingRecent]  = useState(true);

  const [patientSearch,  setPatientSearch]  = useState('');
  const [patientOpen,    setPatientOpen]    = useState(false);
  const [selectedPat,    setSelectedPat]    = useState(null);

  const [aiPreview,      setAiPreview]      = useState('');
  const [aiLoading,      setAiLoading]      = useState(false);

  const [saving,         setSaving]         = useState(false);
  const [apiError,       setApiError]       = useState('');
  const [preview,        setPreview]        = useState(null);   // generated summary object

  const { register, handleSubmit, getValues, formState: { errors } } = useForm({
    defaultValues: {
      doctorId: '',
      admissionDate: '',
      dischargeDate: new Date().toISOString().slice(0, 10),
      diagnosis: '',
      treatment: '',
      followUpInstructions: '',
    },
  });

  const loadRecent = useCallback(async () => {
    setLoadingRecent(true);
    try {
      const r = await getAllSummaries();
      const list = Array.isArray(r.data) ? r.data : r.data.summaries ?? [];
      setRecentSummaries(list.slice(0, 10));
    } catch {
      // silent
    } finally {
      setLoadingRecent(false);
    }
  }, []);

  useEffect(() => {
    getPatients()
      .then((r) => setPatients(Array.isArray(r.data) ? r.data : r.data.patients ?? []))
      .catch(() => {});
    getDoctors()
      .then((r) => setDoctors(r.data))
      .catch(() => {});
    loadRecent();
  }, [loadRecent]);

  const filteredPatients = patients.filter((p) => {
    const q = patientSearch.toLowerCase();
    const name = `${p.firstName ?? ''} ${p.lastName ?? ''}`.toLowerCase();
    const code = (p.patientCode ?? '').toLowerCase();
    return !q || name.includes(q) || code.includes(q);
  });

  const selectPatient = (p) => {
    setSelectedPat(p);
    setPatientOpen(false);
    setPatientSearch('');
  };

  const handleAiFill = () => {
    setAiLoading(true);
    setTimeout(() => {
      setAiPreview(AI_DIET_TEMPLATE);
      setAiLoading(false);
    }, 1200);
  };

  const onSubmit = async (data) => {
    if (!selectedPat) { setApiError('Please select a patient.'); return; }
    setSaving(true); setApiError('');
    const payload = {
      ...data,
      patientId: selectedPat.id,
      patientName: patFullName(selectedPat),
      patientCode: selectedPat.patientCode ?? '',
      followUpInstructions: aiPreview
        ? `${data.followUpInstructions}\n\nDiet plan:\n${aiPreview}`
        : data.followUpInstructions,
    };
    try {
      const res = await generateSummary(payload);
      setPreview(res.data);
      loadRecent();
    } catch (e) {
      setApiError(e.response?.data?.error ?? e.response?.data?.message ?? 'Failed to generate summary.');
    } finally {
      setSaving(false);
    }
  };

  const patFullName = (p) => `${p.firstName ?? ''} ${p.lastName ?? ''}`.trim();
  const docFullName = (d) => d.fullName ?? `${d.firstName ?? ''} ${d.lastName ?? ''}`.trim();

  const previewDoctorName = preview?.doctorName
    ?? doctors.find((d) => d.id === (preview?.doctorId ?? getValues('doctorId')))
        ?.let?.((d) => docFullName(d))
    ?? preview?.doctorId
    ?? '—';

  return (
    <Layout sidebarItems={recSidebar}>
      {/* Header */}
      <div className="mb-5">
        <h1 className="text-xl font-bold text-n800 tracking-tight">Discharge summary</h1>
        <p className="text-sm text-n500 mt-0.5">Generate, preview and download patient discharge documents.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* ── Left: Form ── */}
        <div className="card mb-0">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-7 h-7 rounded-lg bg-purple-50 flex items-center justify-center">
              <svg width="14" height="14" fill="none" stroke="#7c3aed" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <span className="text-sm font-semibold text-n700">Discharge details</span>
          </div>

          {apiError && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-sm text-red-700">
              <svg width="14" height="14" fill="none" stroke="#dc2626" strokeWidth="2" viewBox="0 0 24 24" className="mt-0.5 flex-shrink-0">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <span>{apiError}</span>
              <button type="button" onClick={() => setApiError('')} className="ml-auto">
                <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Patient selector */}
            <div className="mb-3">
              <label className="form-label">Patient *</label>
              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setPatientOpen((o) => !o)}
                  className={`form-input text-left flex items-center justify-between ${!selectedPat ? 'text-n400' : 'text-n800'}`}
                >
                  <span>
                    {selectedPat
                      ? `${patFullName(selectedPat)}${selectedPat.patientCode ? ` · ${selectedPat.patientCode}` : ''}`
                      : 'Search patient…'}
                  </span>
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </button>
                {patientOpen && (
                  <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '4px', background: '#fff', border: '1px solid #E2E8EF', borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,.1)', zIndex: 30 }}>
                    <div style={{ padding: '8px' }}>
                      <input
                        autoFocus
                        className="form-input"
                        placeholder="Search by name or code…"
                        value={patientSearch}
                        onChange={(e) => setPatientSearch(e.target.value)}
                      />
                    </div>
                    <div style={{ maxHeight: '180px', overflowY: 'auto' }}>
                      {filteredPatients.length === 0 ? (
                        <div style={{ padding: '14px', textAlign: 'center', color: '#9AAABB', fontSize: '13px' }}>No patients found.</div>
                      ) : (
                        filteredPatients.slice(0, 15).map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => selectPatient(p)}
                            style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '9px 14px', borderBottom: '1px solid #F1F4F7', background: 'none', cursor: 'pointer', textAlign: 'left' }}
                            className="hover:bg-n50"
                          >
                            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#e0f4f4', color: '#008C8C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: '700', flexShrink: 0 }}>
                              {`${p.firstName?.[0] ?? ''}${p.lastName?.[0] ?? ''}`.toUpperCase() || '?'}
                            </div>
                            <div>
                              <div style={{ fontSize: '13px', fontWeight: '600', color: '#1A2530' }}>{patFullName(p)}</div>
                              {p.patientCode && <div style={{ fontSize: '11px', color: '#9AAABB', fontFamily: 'monospace' }}>{p.patientCode}</div>}
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Doctor */}
            <div className="mb-3">
              <label className="form-label">Attending doctor *</label>
              <select
                className={`form-input ${errors.doctorId ? 'border-red-400' : ''}`}
                {...register('doctorId', { required: 'Select a doctor' })}
              >
                <option value="">Select doctor…</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {docFullName(d)}{d.specialisation ? ` — ${d.specialisation}` : ''}
                  </option>
                ))}
              </select>
              {errors.doctorId && <p className="text-xs text-red-500 mt-1">{errors.doctorId.message}</p>}
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="form-label">Admission date *</label>
                <input
                  type="date"
                  className={`form-input ${errors.admissionDate ? 'border-red-400' : ''}`}
                  {...register('admissionDate', { required: 'Required' })}
                />
                {errors.admissionDate && <p className="text-xs text-red-500 mt-1">{errors.admissionDate.message}</p>}
              </div>
              <div>
                <label className="form-label">Discharge date *</label>
                <input
                  type="date"
                  className={`form-input ${errors.dischargeDate ? 'border-red-400' : ''}`}
                  {...register('dischargeDate', { required: 'Required' })}
                />
                {errors.dischargeDate && <p className="text-xs text-red-500 mt-1">{errors.dischargeDate.message}</p>}
              </div>
            </div>

            {/* Diagnosis */}
            <div className="mb-3">
              <label className="form-label">Diagnosis *</label>
              <textarea
                rows={3}
                className={`form-input resize-none ${errors.diagnosis ? 'border-red-400' : ''}`}
                placeholder="Primary diagnosis and ICD-10 code if applicable…"
                {...register('diagnosis', { required: 'Required' })}
              />
              {errors.diagnosis && <p className="text-xs text-red-500 mt-1">{errors.diagnosis.message}</p>}
            </div>

            {/* Treatment */}
            <div className="mb-3">
              <label className="form-label">Treatment summary *</label>
              <textarea
                rows={3}
                className={`form-input resize-none ${errors.treatment ? 'border-red-400' : ''}`}
                placeholder="Medications, procedures, surgical interventions…"
                {...register('treatment', { required: 'Required' })}
              />
              {errors.treatment && <p className="text-xs text-red-500 mt-1">{errors.treatment.message}</p>}
            </div>

            {/* Follow-up instructions */}
            <div className="mb-4">
              <div className="flex justify-between items-center mb-1">
                <label className="form-label mb-0">Follow-up instructions</label>
                <button
                  type="button"
                  onClick={handleAiFill}
                  disabled={aiLoading}
                  className="btn btn-ai text-xs py-1 px-3"
                >
                  {aiLoading ? (
                    <>
                      <svg className="animate-spin" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                      </svg>
                      Generating…
                    </>
                  ) : (
                    <>
                      <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
                      </svg>
                      AI auto-fill
                    </>
                  )}
                </button>
              </div>
              <textarea
                rows={3}
                className="form-input resize-none"
                placeholder="Diet, activity restrictions, follow-up visits…"
                {...register('followUpInstructions')}
              />
            </div>

            {/* AI diet preview */}
            {aiPreview && (
              <div className="rounded-lg border border-p200 bg-p50 p-3 mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <svg width="13" height="13" fill="none" stroke="#008C8C" strokeWidth="2" viewBox="0 0 24 24">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
                  </svg>
                  <span className="text-xs font-semibold text-p600">AI-generated diet plan preview</span>
                </div>
                <pre className="text-xs text-p700 font-sans whitespace-pre-wrap leading-relaxed">{aiPreview}</pre>
                <button
                  type="button"
                  onClick={() => setAiPreview('')}
                  className="mt-2 text-xs text-p500 hover:text-p700 underline"
                >
                  Remove AI content
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary w-full justify-center py-2.5"
            >
              {saving ? (
                <>
                  <svg className="animate-spin" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                  </svg>
                  Generating PDF…
                </>
              ) : (
                <>
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                  </svg>
                  Generate PDF &amp; Save
                </>
              )}
            </button>
          </form>
        </div>

        {/* ── Right: Preview ── */}
        <div className="flex flex-col gap-3">
          {/* Summary preview */}
          <div className="card mb-0 flex-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-s50 flex items-center justify-center">
                <svg width="14" height="14" fill="none" stroke="#2D5A8E" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              </div>
              <span className="text-sm font-semibold text-n700">Document preview</span>
            </div>

            {preview ? (
              <div>
                {/* Header strip */}
                <div className="rounded-lg bg-s900 text-white p-4 mb-4">
                  <div className="text-xs text-white/50 mb-0.5 uppercase tracking-widest">Discharge summary</div>
                  <div className="text-base font-bold">
                    {preview.patientName ?? (selectedPat ? patFullName(selectedPat) : '—')}
                  </div>
                  {(preview.patientCode ?? selectedPat?.patientCode) && (
                    <div className="text-xs text-white/60 font-mono mt-0.5">
                      {preview.patientCode ?? selectedPat?.patientCode}
                    </div>
                  )}
                </div>

                {/* Fields grid */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <PreviewField label="Attending doctor" value={preview.doctorName ?? '—'} />
                  <PreviewField label="Department" value={preview.department ?? '—'} />
                  <PreviewField label="Admission date" value={preview.admissionDate ?? '—'} />
                  <PreviewField label="Discharge date" value={preview.dischargeDate ?? '—'} />
                </div>

                <PreviewSection label="Diagnosis" value={preview.diagnosis} />
                <PreviewSection label="Treatment" value={preview.treatment} />
                {preview.followUpInstructions && (
                  <PreviewSection label="Follow-up instructions" value={preview.followUpInstructions} />
                )}

                {/* Download PDF */}
                {preview.pdfUrl && (
                  <a
                    href={preview.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary w-full justify-center mt-4"
                  >
                    <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                      <polyline points="7 10 12 15 17 10"/>
                      <line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                    Download PDF
                  </a>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-n400">
                <div className="w-14 h-14 rounded-xl bg-n100 flex items-center justify-center mb-3">
                  <svg width="24" height="24" fill="none" stroke="#9AAABB" strokeWidth="1.5" viewBox="0 0 24 24">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                    <line x1="16" y1="13" x2="8" y2="13"/>
                    <line x1="16" y1="17" x2="8" y2="17"/>
                    <polyline points="10 9 9 9 8 9"/>
                  </svg>
                </div>
                <div className="text-sm font-medium text-n500 mb-1">No preview yet</div>
                <div className="text-xs text-n400 text-center max-w-[200px]">
                  Fill in the form and click "Generate PDF &amp; Save" to see the summary here.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent discharge summaries */}
      <div className="card mb-0">
        <div className="flex justify-between items-center mb-4">
          <span className="card-title">Recent discharge summaries</span>
          <button onClick={loadRecent} className="btn btn-secondary text-xs py-1 px-2.5">
            <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <polyline points="23 4 23 10 17 10"/>
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
            </svg>
            Refresh
          </button>
        </div>
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {['Patient', 'Doctor', 'Admission', 'Discharge', 'Diagnosis', 'PDF'].map((h) => (
                <th key={h} className="text-left text-xs font-semibold text-n500 pb-2.5 border-b border-n200 pr-4">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loadingRecent ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-sm text-n400">
                  <svg className="animate-spin mx-auto mb-1.5" width="18" height="18" fill="none" stroke="#008C8C" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                  </svg>
                  Loading summaries…
                </td>
              </tr>
            ) : recentSummaries.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-sm text-n400">
                  No discharge summaries found.
                </td>
              </tr>
            ) : (
              recentSummaries.map((s) => (
                <tr key={s.id} className="border-b border-n100 last:border-0 hover:bg-n50 transition-colors">
                  <td className="py-2.5 pr-4 text-sm font-medium text-n800">
                    {s.patientName ?? s.patient?.firstName ?? '—'}
                  </td>
                  <td className="py-2.5 pr-4 text-sm text-n600">
                    {s.doctorName ?? s.doctor?.firstName ?? '—'}
                  </td>
                  <td className="py-2.5 pr-4 text-sm text-n600">{s.admissionDate ?? '—'}</td>
                  <td className="py-2.5 pr-4 text-sm text-n600">{s.dischargeDate ?? '—'}</td>
                  <td className="py-2.5 pr-4 text-sm text-n600 max-w-[200px] truncate">
                    {s.diagnosis ?? '—'}
                  </td>
                  <td className="py-2.5">
                    {s.pdfUrl ? (
                      <a
                        href={s.pdfUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-secondary text-xs py-1 px-2.5"
                      >
                        <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                          <polyline points="7 10 12 15 17 10"/>
                          <line x1="12" y1="15" x2="12" y2="3"/>
                        </svg>
                        PDF
                      </a>
                    ) : (
                      <span className="text-xs text-n400">—</span>
                    )}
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

// ── Small preview helpers ─────────────────────────────────────────────────────
function PreviewField({ label, value }) {
  return (
    <div className="bg-n50 rounded-lg p-2.5 border border-n200">
      <div className="text-xs text-n400 mb-0.5">{label}</div>
      <div className="text-sm font-medium text-n800">{value || '—'}</div>
    </div>
  );
}

function PreviewSection({ label, value }) {
  if (!value) return null;
  return (
    <div className="mb-3">
      <div className="text-xs font-semibold text-n500 uppercase tracking-wide mb-1">{label}</div>
      <div className="text-sm text-n700 bg-n50 rounded-lg p-3 border border-n200 whitespace-pre-wrap leading-relaxed">
        {value}
      </div>
    </div>
  );
}
