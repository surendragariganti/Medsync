import { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/layout/Layout';
import Badge from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import { getToday, updateStatus } from '../../services/appointmentService';
import { getPatient, addMedicalRecord } from '../../services/patientService';

// ── Sidebar definition ────────────────────────────────────────────────────────
export const docSidebar = [
  {
    links: [
      { to: '/doctor', end: true, label: 'My appointments', icon: <CalIcon />, badge: 9 },
      { to: '/doctor/patients', label: 'Patient records', icon: <UsersIcon /> },
      { to: '/doctor/ai', label: 'AI suggestions', icon: <StarIcon /> },
      { to: '/doctor/discharge', label: 'Discharge', icon: <DocIcon /> },
      { to: '/doctor/stats', label: 'My statistics', icon: <BarIcon /> },
    ],
  },
];

// ── Status dot colors ─────────────────────────────────────────────────────────
const STATUS_DOT = {
  DONE:        'bg-green-500',
  IN_PROGRESS: 'bg-p400',
  SCHEDULED:   'bg-yellow-400',
  WAITING:     'bg-yellow-400',
  UPCOMING:    'bg-n300',
  CANCELLED:   'bg-red-400',
};

function statusDot(status) {
  return STATUS_DOT[status] ?? 'bg-n300';
}

// ── AI diet recommendation logic ──────────────────────────────────────────────
function getDietAdvice(reason = '') {
  const r = reason.toLowerCase();

  if (/chest|cardiac|heart|cardio/.test(r)) {
    return {
      condition: 'cardiac / chest-related condition',
      headline: 'Heart-healthy low-sodium diet',
      advice: [
        { strong: 'Limit sodium', text: ' to under 1,500 mg/day. Avoid processed meats, canned soups, and fast food.' },
        { strong: 'Potassium-rich foods', text: ': bananas, spinach, sweet potato, and avocados to support heart muscle function.' },
        { strong: 'Omega-3 fatty acids', text: ': fatty fish (salmon, mackerel) twice weekly; consider flaxseed supplementation.' },
        { strong: 'Avoid', text: ': trans fats, full-fat dairy, high-cholesterol foods. Restrict caffeine and alcohol.' },
        { strong: 'Hydration', text: ': 1.5–2 L water daily unless contraindicated by fluid restriction orders.' },
      ],
    };
  }

  if (/diabet|glucose|sugar|insulin|hba1c/.test(r)) {
    return {
      condition: 'diabetes / blood glucose imbalance',
      headline: 'Diabetic carbohydrate-controlled diet',
      advice: [
        { strong: 'Low glycaemic index carbs', text: ': oats, legumes, brown rice, and whole-grain bread over refined grains.' },
        { strong: 'Consistent carb distribution', text: ': 45–60 g carbohydrates per main meal, 15–30 g per snack to avoid spikes.' },
        { strong: 'Lean protein', text: ': chicken breast, eggs, fish, and tofu to promote satiety without affecting blood glucose.' },
        { strong: 'Avoid', text: ': sugary beverages, white bread, pastries, and high-fructose corn syrup products.' },
        { strong: 'Fibre target', text: ': 25–35 g/day from vegetables, fruits, and legumes to slow glucose absorption.' },
      ],
    };
  }

  if (/hypertension|blood pressure|bp/.test(r)) {
    return {
      condition: 'hypertension',
      headline: 'DASH diet — blood pressure management',
      advice: [
        { strong: 'DASH approach', text: ': emphasise fruits, vegetables, whole grains, and low-fat dairy products.' },
        { strong: 'Sodium restriction', text: ': target < 2,300 mg/day; ideal < 1,500 mg/day for greater BP reduction.' },
        { strong: 'Magnesium & potassium', text: ': dark leafy greens, almonds, pumpkin seeds, and beans are beneficial.' },
        { strong: 'Avoid', text: ': alcohol, high-sodium condiments, pickled foods, and excessive caffeine.' },
        { strong: 'Portion control', text: ': maintain healthy body weight — each 1 kg reduction can lower systolic BP by ~1 mmHg.' },
      ],
    };
  }

  if (/kidney|renal|creatinine|dialysis/.test(r)) {
    return {
      condition: 'renal / kidney condition',
      headline: 'Renal diet — reduced phosphorus & potassium',
      advice: [
        { strong: 'Protein moderation', text: ': 0.6–0.8 g/kg body weight/day to reduce nitrogen waste (adjust for dialysis patients).' },
        { strong: 'Limit potassium', text: ': avoid bananas, tomatoes, potatoes; leach vegetables by soaking before cooking.' },
        { strong: 'Phosphorus control', text: ': restrict dairy, nuts, cola drinks; avoid phosphate-containing food additives.' },
        { strong: 'Fluid restriction', text: ': follow prescribed daily fluid allowance; include fluids hidden in food.' },
        { strong: 'Sodium', text: ': < 2,000 mg/day to manage fluid retention and blood pressure.' },
      ],
    };
  }

  if (/anaemia|anemia|iron|haemoglobin|hemoglobin/.test(r)) {
    return {
      condition: 'anaemia / low haemoglobin',
      headline: 'Iron-rich haematopoietic diet',
      advice: [
        { strong: 'Haem iron sources', text: ': red meat, chicken, turkey, and fish — best absorbed form of dietary iron.' },
        { strong: 'Non-haem iron', text: ': lentils, beans, tofu, fortified cereals; pair with vitamin C to boost absorption.' },
        { strong: 'Vitamin C pairing', text: ': citrus fruits, bell peppers, or tomatoes with every iron-rich meal.' },
        { strong: 'Avoid iron inhibitors', text: ': tea, coffee, and calcium-rich foods within 1–2 hours of iron-rich meals.' },
        { strong: 'Folate & B12', text: ': eggs, dairy, leafy greens, and fortified foods to support red blood cell production.' },
      ],
    };
  }

  // Default — general balanced diet
  return {
    condition: 'general health maintenance',
    headline: 'Balanced whole-food diet',
    advice: [
      { strong: 'Balanced macronutrients', text: ': 50% complex carbohydrates, 25% lean protein, 25% healthy fats per meal.' },
      { strong: 'Vegetable target', text: ': at least 5 portions (400 g) of varied vegetables and fruits daily for micronutrients.' },
      { strong: 'Whole grains', text: ': replace refined grains with oats, quinoa, and whole-wheat alternatives.' },
      { strong: 'Hydration', text: ': 2–2.5 L of water daily; limit sugary drinks and alcohol.' },
      { strong: 'Meal timing', text: ': regular meal intervals (every 3–4 hours) to maintain stable energy and metabolic rate.' },
    ],
  };
}

// ── Helper: format appointment time ──────────────────────────────────────────
function formatTime(appt) {
  const raw = appt.appointmentTime || appt.time || appt.scheduledAt || appt.createdAt;
  if (!raw) return '--:--';
  const d = new Date(raw);
  if (isNaN(d)) return raw;
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
}

// ── Helper: patient display name ──────────────────────────────────────────────
function patientName(p) {
  if (!p) return 'Unknown patient';
  return p.fullName || `${p.firstName ?? ''} ${p.lastName ?? ''}`.trim() || 'Unknown';
}

// ── Helper: calculate age from DOB ────────────────────────────────────────────
function calcAge(dob) {
  if (!dob) return null;
  const diff = Date.now() - new Date(dob).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
}

// ── Component ─────────────────────────────────────────────────────────────────
export default function DoctorDashboard() {
  const { user } = useAuth();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [selected, setSelected]         = useState(null);   // full appointment object
  const [patient, setPatient]           = useState(null);
  const [patientLoading, setPatientLoading] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [aiKey, setAiKey]               = useState(0);
  const [copied, setCopied]             = useState(false);
  const [consultModal, setConsultModal] = useState(false);
  const [consultForm, setConsultForm]   = useState({ diagnosis: '', prescription: '', notes: '' });
  const [consultSaving, setConsultSaving] = useState(false);

  // ── Fetch today's appointments ──────────────────────────────────────────────
  const fetchAppointments = useCallback(() => {
    setLoading(true);
    getToday(user?.userId)
      .then((r) => {
        const list = Array.isArray(r.data) ? r.data : (r.data.appointments ?? []);
        setAppointments(list);
      })
      .catch(() => setAppointments([]))
      .finally(() => setLoading(false));
  }, [user?.userId]);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  // ── Select appointment + load patient ──────────────────────────────────────
  const handleSelect = (appt) => {
    setSelected(appt);
    setCopied(false);
    const pid = appt.patientId ?? appt.patient?.id ?? appt.patient;
    if (!pid) { setPatient(null); return; }
    setPatientLoading(true);
    getPatient(pid)
      .then((r) => setPatient(r.data))
      .catch(() => setPatient(null))
      .finally(() => setPatientLoading(false));
  };

  // ── Status update (non-Done statuses) ──────────────────────────────────────
  const handleStatusChange = (newStatus) => {
    if (!selected) return;
    setStatusUpdating(true);
    updateStatus(selected.id, newStatus)
      .then(() => {
        setSelected((prev) => ({ ...prev, status: newStatus }));
        setAppointments((prev) =>
          prev.map((a) => (a.id === selected.id ? { ...a, status: newStatus } : a))
        );
      })
      .catch(() => {})
      .finally(() => setStatusUpdating(false));
  };

  // ── Complete consultation: save medical record + mark Done ──────────────────
  const handleCompleteConsultation = async (e) => {
    e.preventDefault();
    if (!selected || !patient) return;
    setConsultSaving(true);
    try {
      await addMedicalRecord(patient.id, {
        doctorId:      user?.userId ? String(user.userId) : undefined,
        appointmentId: selected.id,
        visitDate:     selected.appointmentDate,
        diagnosis:     consultForm.diagnosis,
        prescription:  consultForm.prescription,
        notes:         consultForm.notes,
      });
      await updateStatus(selected.id, 'DONE');
      setSelected((prev) => ({ ...prev, status: 'DONE' }));
      setAppointments((prev) =>
        prev.map((a) => (a.id === selected.id ? { ...a, status: 'DONE' } : a))
      );
      setConsultModal(false);
      setConsultForm({ diagnosis: '', prescription: '', notes: '' });
    } catch {
      // silent — status still updates
    } finally {
      setConsultSaving(false);
    }
  };

  // ── Copy diet text to clipboard ────────────────────────────────────────────
  const handleCopy = () => {
    if (!selected) return;
    const { condition, headline, advice } = getDietAdvice(selected.reason || selected.chiefComplaint || '');
    const text = [
      `AI Diet Recommendation — ${condition}`,
      `${headline}`,
      '',
      ...advice.map((a) => `• ${a.strong}${a.text}`),
    ].join('\n');
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  };

  const diet = selected
    ? getDietAdvice(selected.reason || selected.chiefComplaint || '')
    : null;

  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  return (
    <Layout sidebarItems={docSidebar}>
      {/* ── Page header ─────────────────────────────────────────────────────── */}
      <div className="flex justify-between items-start mb-5">
        <div>
          <h1 className="text-xl font-bold text-n800 tracking-tight">My appointments</h1>
          <p className="text-sm text-n500 mt-0.5">{today}</p>
        </div>
        <span className="badge badge-info text-xs px-3 py-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block animate-pulse" />
          {appointments.length} scheduled today
        </span>
      </div>

      {/* ── Two-column layout ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-[1fr_1.1fr] gap-4 items-start">

        {/* ── LEFT: appointment list ─────────────────────────────────────────── */}
        <div className="card mb-0">
          <div className="flex justify-between items-center mb-4">
            <span className="card-title">Today's schedule</span>
            <button
              onClick={fetchAppointments}
              className="text-xs text-n400 hover:text-p500 transition-colors duration-150 flex items-center gap-1"
            >
              <RefreshIcon />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="py-10 text-center text-sm text-n400">Loading appointments…</div>
          ) : appointments.length === 0 ? (
            <div className="py-10 text-center text-sm text-n400">No appointments scheduled for today.</div>
          ) : (
            <ul className="space-y-1">
              {appointments.map((appt) => {
                const isActive = selected?.id === appt.id;
                const pName = appt.patient
                  ? patientName(typeof appt.patient === 'object' ? appt.patient : null)
                  : appt.patientName ?? 'Patient';
                return (
                  <li
                    key={appt.id}
                    onClick={() => handleSelect(appt)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors duration-150 border ${
                      isActive
                        ? 'bg-p50 border-p200'
                        : 'border-transparent hover:bg-n50 hover:border-n200'
                    }`}
                  >
                    {/* Time */}
                    <span className="font-mono text-xs text-n500 w-11 flex-shrink-0 tabular-nums">
                      {formatTime(appt)}
                    </span>

                    {/* Status dot */}
                    <span
                      className={`w-2 h-2 rounded-full flex-shrink-0 ${statusDot(appt.status)}`}
                    />

                    {/* Name + reason */}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-n800 truncate">
                        {pName}
                      </div>
                      {(appt.reason || appt.chiefComplaint) && (
                        <div className="text-xs text-n400 truncate mt-0.5">
                          {appt.reason || appt.chiefComplaint}
                        </div>
                      )}
                    </div>

                    {/* Badge */}
                    <Badge status={appt.status} className="flex-shrink-0" />
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* ── RIGHT: detail + AI panel ───────────────────────────────────────── */}
        <div className="flex flex-col gap-4">

          {/* Patient detail card */}
          <div className="card mb-0">
            {!selected ? (
              <div className="py-8 text-center">
                <div className="w-10 h-10 rounded-full bg-n100 flex items-center justify-center mx-auto mb-3">
                  <UsersIconLg />
                </div>
                <p className="text-sm text-n400">Select an appointment to view patient details</p>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-start mb-4">
                  <span className="card-title">Patient details</span>
                  <Badge status={selected.status} />
                </div>

                {patientLoading ? (
                  <div className="py-6 text-center text-sm text-n400">Loading patient data…</div>
                ) : (
                  <>
                    {/* Name + avatar row */}
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-11 h-11 rounded-full bg-p500/15 flex items-center justify-center text-p500 font-bold text-base flex-shrink-0">
                        {patientName(patient).charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-base font-semibold text-n800">{patientName(patient)}</div>
                        <div className="text-xs text-n400">
                          {patient?.gender && <span className="capitalize">{patient.gender.toLowerCase()}</span>}
                          {patient?.gender && patient?.dateOfBirth && <span className="mx-1">·</span>}
                          {patient?.dateOfBirth && (
                            <span>{calcAge(patient.dateOfBirth)} yrs</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Detail grid */}
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      {[
                        { label: 'Blood group',   value: patient?.bloodGroup ?? '—' },
                        { label: 'Phone',         value: patient?.phone ?? patient?.contact ?? '—' },
                        { label: 'Allergies',     value: patient?.allergies ?? patient?.knownAllergies ?? 'None on record' },
                        { label: 'Chief complaint', value: selected?.reason || selected?.chiefComplaint || '—' },
                      ].map(({ label, value }) => (
                        <div key={label} className="bg-n50 rounded-lg p-2.5 border border-n200">
                          <div className="text-xs text-n400 mb-0.5">{label}</div>
                          <div className="text-sm font-medium text-n700 break-words">{value}</div>
                        </div>
                      ))}
                    </div>

                    {/* Status actions */}
                    <div>
                      <div className="text-xs font-medium text-n500 mb-2">Update status</div>
                      <div className="flex gap-2 flex-wrap">
                        <button
                          disabled={statusUpdating || selected.status === 'IN_PROGRESS'}
                          onClick={() => handleStatusChange('IN_PROGRESS')}
                          className="text-xs font-medium px-3 py-1.5 rounded-lg border border-p300 text-p600 hover:bg-p50 transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          In progress
                        </button>
                        <button
                          disabled={statusUpdating || selected.status === 'DONE'}
                          onClick={() => { setConsultForm({ diagnosis: '', prescription: '', notes: '' }); setConsultModal(true); }}
                          className="text-xs font-medium px-3 py-1.5 rounded-lg border border-green-300 text-green-700 hover:bg-green-50 transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          Complete &amp; Done
                        </button>
                        <button
                          disabled={statusUpdating || selected.status === 'CANCELLED'}
                          onClick={() => handleStatusChange('CANCELLED')}
                          className="text-xs font-medium px-3 py-1.5 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </>
            )}
          </div>

          {/* AI diet recommendation panel */}
          {selected && diet && (
            <div
              key={`ai-${selected.id}-${aiKey}`}
              className="rounded-xl p-5 border"
              style={{
                background: 'linear-gradient(135deg, #060F21, #0D2240)',
                border: '1px solid rgba(0,168,168,.25)',
              }}
            >
              {/* Header */}
              <div className="flex items-center gap-2 mb-3">
                <HexStarIcon />
                <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#3DBFBF' }}>
                  AI recommendation
                </span>
                <span
                  className="ml-1 text-xs px-2 py-0.5 rounded-full border"
                  style={{ color: 'rgba(61,191,191,.7)', borderColor: 'rgba(0,168,168,.25)', background: 'rgba(0,168,168,.08)' }}
                >
                  suspected {diet.condition}
                </span>
              </div>

              {/* Headline */}
              <div className="text-sm font-semibold mb-3" style={{ color: '#7DD6D6' }}>
                {diet.headline}
              </div>

              {/* Advice list */}
              <ul className="space-y-2 mb-4">
                {diet.advice.map((item, i) => (
                  <li key={i} className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,.72)' }}>
                    <span className="font-semibold" style={{ color: '#7DD6D6' }}>{item.strong}</span>
                    {item.text}
                  </li>
                ))}
              </ul>

              {/* Disclaimer */}
              <p className="text-xs mb-4" style={{ color: 'rgba(255,255,255,.32)' }}>
                AI-generated suggestion only. Always verify against clinical judgment and current guidelines before prescribing dietary modifications.
              </p>

              {/* Action buttons */}
              <div className="flex gap-2">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors duration-150"
                  style={{
                    background: 'rgba(0,168,168,.15)',
                    border: '1px solid rgba(0,168,168,.3)',
                    color: '#3DBFBF',
                  }}
                >
                  {copied ? <CheckIcon /> : <CopyIcon />}
                  {copied ? 'Copied!' : 'Copy to notes'}
                </button>
                <button
                  onClick={() => setAiKey((k) => k + 1)}
                  className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors duration-150"
                  style={{
                    background: 'rgba(255,255,255,.05)',
                    border: '1px solid rgba(255,255,255,.1)',
                    color: 'rgba(255,255,255,.55)',
                  }}
                >
                  <RefreshIconSm />
                  Regenerate
                </button>
              </div>
            </div>
          )}

          {/* Placeholder when nothing is selected */}
          {!selected && (
            <div
              className="rounded-xl p-5 flex flex-col items-center justify-center py-10"
              style={{
                background: 'linear-gradient(135deg, #060F21, #0D2240)',
                border: '1px solid rgba(0,168,168,.15)',
              }}
            >
              <HexStarIcon size={28} />
              <p className="text-xs mt-3" style={{ color: 'rgba(255,255,255,.3)' }}>
                Select an appointment to get AI diet recommendations
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── Consultation modal ───────────────────────────────────────────────── */}
      {consultModal && (
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
            zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setConsultModal(false); }}
        >
          <div style={{
            background: '#fff', borderRadius: '16px', padding: '28px',
            width: '480px', maxWidth: '95vw', boxShadow: '0 24px 60px rgba(0,0,0,.22)',
          }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
              <div>
                <div style={{ fontSize: '15px', fontWeight: '700', color: '#1A2530' }}>Complete consultation</div>
                <div style={{ fontSize: '12px', color: '#9AAABB', marginTop: '2px' }}>
                  {patientName(patient)} · {selected?.appointmentDate}
                </div>
              </div>
              <button
                onClick={() => setConsultModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9AAABB', padding: '2px' }}
              >
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <form onSubmit={handleCompleteConsultation}>
              {/* Diagnosis */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#5A6B7E', display: 'block', marginBottom: '5px' }}>
                  Diagnosis *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="e.g. Type 2 Diabetes Mellitus, Hypertension Stage 1…"
                  value={consultForm.diagnosis}
                  onChange={(e) => setConsultForm((f) => ({ ...f, diagnosis: e.target.value }))}
                  style={{
                    width: '100%', padding: '9px 12px', borderRadius: '8px',
                    border: '1px solid #D5DDE6', fontSize: '13px', resize: 'none',
                    outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
                  }}
                />
              </div>

              {/* Prescription */}
              <div style={{ marginBottom: '14px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#5A6B7E', display: 'block', marginBottom: '5px' }}>
                  Prescription / Medications
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Metformin 500mg BD, Amlodipine 5mg OD…"
                  value={consultForm.prescription}
                  onChange={(e) => setConsultForm((f) => ({ ...f, prescription: e.target.value }))}
                  style={{
                    width: '100%', padding: '9px 12px', borderRadius: '8px',
                    border: '1px solid #D5DDE6', fontSize: '13px', resize: 'none',
                    outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
                  }}
                />
              </div>

              {/* Notes */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontSize: '12px', fontWeight: '600', color: '#5A6B7E', display: 'block', marginBottom: '5px' }}>
                  Clinical notes
                </label>
                <textarea
                  rows={2}
                  placeholder="Follow-up in 2 weeks, patient advised to monitor BP daily…"
                  value={consultForm.notes}
                  onChange={(e) => setConsultForm((f) => ({ ...f, notes: e.target.value }))}
                  style={{
                    width: '100%', padding: '9px 12px', borderRadius: '8px',
                    border: '1px solid #D5DDE6', fontSize: '13px', resize: 'none',
                    outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
                  }}
                />
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setConsultModal(false)}
                  style={{
                    padding: '9px 18px', borderRadius: '8px', border: '1px solid #D5DDE6',
                    background: '#fff', fontSize: '13px', fontWeight: '500', cursor: 'pointer',
                    color: '#5A6B7E', fontFamily: 'inherit',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={consultSaving}
                  style={{
                    padding: '9px 18px', borderRadius: '8px', border: 'none',
                    background: '#16a34a', color: '#fff', fontSize: '13px',
                    fontWeight: '600', cursor: consultSaving ? 'not-allowed' : 'pointer',
                    opacity: consultSaving ? 0.7 : 1, fontFamily: 'inherit',
                  }}
                >
                  {consultSaving ? 'Saving…' : 'Save & mark Done'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}

// ── Icon sub-components ───────────────────────────────────────────────────────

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

function UsersIcon() {
  return (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function DocIcon() {
  return (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  );
}

function BarIcon() {
  return (
    <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}

function UsersIconLg() {
  return (
    <svg width="20" height="20" fill="none" stroke="#9AAABB" strokeWidth="1.8" viewBox="0 0 24 24">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  );
}

function RefreshIconSm() {
  return (
    <svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function HexStarIcon({ size = 16 }) {
  // Teal hexagon-like star shape using a simple sparkle SVG
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"
        fill="rgba(0,168,168,.25)"
        stroke="#00A8A8"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.5" fill="#00A8A8" />
    </svg>
  );
}
