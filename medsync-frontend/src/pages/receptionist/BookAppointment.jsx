import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import Layout from '../../components/layout/Layout';
import Badge from '../../components/common/Badge';
import { getPatients } from '../../services/patientService';
import { getDoctors } from '../../services/doctorService';
import { getAppointments, createAppointment, updateStatus } from '../../services/appointmentService';
import { recSidebar } from './RecDashboard';

const APPT_STATUSES = ['SCHEDULED', 'IN_PROGRESS', 'DONE', 'CANCELLED'];

export default function BookAppointment() {
  const [patients,      setPatients]      = useState([]);
  const [doctors,       setDoctors]       = useState([]);
  const [todayAppts,    setTodayAppts]    = useState([]);
  const [loadingAppts,  setLoadingAppts]  = useState(true);

  const [patientSearch, setPatientSearch] = useState('');
  const [patientOpen,   setPatientOpen]   = useState(false);
  const [selectedPat,   setSelectedPat]   = useState(null);

  const [saving,   setSaving]   = useState(false);
  const [success,  setSuccess]  = useState(false);
  const [apiError, setApiError] = useState('');

  const [updatingId,    setUpdatingId]    = useState(null);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm({
    defaultValues: { doctorId: '', appointmentDate: new Date().toISOString().slice(0, 10), appointmentTime: '', reason: '' },
  });

  const loadAppts = useCallback(async () => {
    setLoadingAppts(true);
    const today = new Date().toISOString().slice(0, 10);
    try {
      const r = await getAppointments({ date: today });
      const list = Array.isArray(r.data) ? r.data : r.data.appointments ?? [];
      setTodayAppts(list);
    } catch {
      // silent
    } finally {
      setLoadingAppts(false);
    }
  }, []);

  useEffect(() => {
    getPatients()
      .then((r) => setPatients(Array.isArray(r.data) ? r.data : r.data.patients ?? []))
      .catch(() => {});
    getDoctors('ACTIVE')
      .then((r) => setDoctors(r.data))
      .catch(() => {});
    loadAppts();
  }, [loadAppts]);

  const filteredPatients = patients.filter((p) => {
    const q = patientSearch.toLowerCase();
    const name = `${p.firstName ?? ''} ${p.lastName ?? ''}`.toLowerCase();
    const code = (p.patientCode ?? '').toLowerCase();
    return !q || name.includes(q) || code.includes(q);
  });

  const selectPatient = (p) => {
    setSelectedPat(p);
    setValue('patientId', p.id);
    setPatientOpen(false);
    setPatientSearch('');
  };

  const onSubmit = async (data) => {
    if (!selectedPat) { setApiError('Please select a patient.'); return; }
    setSaving(true); setApiError(''); setSuccess(false);
    try {
      await createAppointment({ ...data, patientId: selectedPat.id });
      setSuccess(true);
      setSelectedPat(null);
      reset({ doctorId: '', appointmentDate: new Date().toISOString().slice(0, 10), appointmentTime: '', reason: '' });
      loadAppts();
      setTimeout(() => setSuccess(false), 4000);
    } catch (e) {
      setApiError(e.response?.data?.error ?? e.response?.data?.message ?? 'Failed to book appointment.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusUpdate = async (apptId, newStatus) => {
    setUpdatingId(apptId);
    try {
      await updateStatus(apptId, newStatus);
      setTodayAppts((prev) => prev.map((a) => a.id === apptId ? { ...a, status: newStatus } : a));
    } catch {
      // silent
    } finally {
      setUpdatingId(null);
    }
  };

  const patFullName = (p) => `${p.firstName ?? ''} ${p.lastName ?? ''}`.trim();

  return (
    <Layout sidebarItems={recSidebar}>
      {/* Header */}
      <div className="mb-5">
        <h1 className="text-xl font-bold text-n800 tracking-tight">Book appointment</h1>
        <p className="text-sm text-n500 mt-0.5">Schedule a new appointment and manage today's schedule below.</p>
      </div>

      {/* Booking form */}
      <div className="card mb-4">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center">
            <svg width="14" height="14" fill="none" stroke="#2563eb" strokeWidth="2" viewBox="0 0 24 24">
              <rect x="3" y="4" width="18" height="18" rx="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
          </div>
          <span className="text-sm font-semibold text-n700">New appointment</span>
        </div>

        {success && (
          <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-lg p-3 mb-4 text-sm text-green-700">
            <svg width="16" height="16" fill="none" stroke="#16a34a" strokeWidth="2.5" viewBox="0 0 24 24">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            Appointment booked successfully.
          </div>
        )}

        {apiError && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-sm text-red-700">
            <svg width="16" height="16" fill="none" stroke="#dc2626" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {apiError}
            <button type="button" onClick={() => setApiError('')} className="ml-auto">
              <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-2 gap-4">
            {/* Patient selector */}
            <div className="col-span-2">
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
                      : 'Search and select a patient…'}
                  </span>
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </button>
                {patientOpen && (
                  <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '4px', background: '#fff', border: '1px solid #E2E8EF', borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,.1)', zIndex: 30 }}>
                    <div style={{ padding: '8px' }}>
                      <div style={{ position: 'relative' }}>
                        <svg style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} width="14" height="14" fill="none" stroke="#6B7D8E" strokeWidth="2" viewBox="0 0 24 24">
                          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                        </svg>
                        <input
                          autoFocus
                          className="form-input"
                          style={{ paddingLeft: '32px' }}
                          placeholder="Search by name or patient code…"
                          value={patientSearch}
                          onChange={(e) => setPatientSearch(e.target.value)}
                        />
                      </div>
                    </div>
                    <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      {filteredPatients.length === 0 ? (
                        <div style={{ padding: '16px', textAlign: 'center', color: '#9AAABB', fontSize: '13px' }}>No patients found.</div>
                      ) : (
                        filteredPatients.slice(0, 15).map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => selectPatient(p)}
                            style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '10px 14px', borderBottom: '1px solid #F1F4F7', background: 'none', cursor: 'pointer', textAlign: 'left' }}
                            className="hover:bg-n50 transition-colors duration-100"
                          >
                            <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: '#e0f4f4', color: '#008C8C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '700', flexShrink: 0 }}>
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
            <div>
              <label className="form-label">Doctor *</label>
              <select
                className={`form-input ${errors.doctorId ? 'border-red-400' : ''}`}
                {...register('doctorId', { required: 'Select a doctor' })}
              >
                <option value="">Select doctor…</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.fullName ?? `${d.firstName ?? ''} ${d.lastName ?? ''}`.trim()} — {d.specialisation}
                  </option>
                ))}
              </select>
              {errors.doctorId && <p className="text-xs text-red-500 mt-1">{errors.doctorId.message}</p>}
            </div>

            {/* Date */}
            <div>
              <label className="form-label">Date *</label>
              <input
                type="date"
                className={`form-input ${errors.appointmentDate ? 'border-red-400' : ''}`}
                {...register('appointmentDate', { required: 'Select a date' })}
              />
              {errors.appointmentDate && <p className="text-xs text-red-500 mt-1">{errors.appointmentDate.message}</p>}
            </div>

            {/* Time */}
            <div>
              <label className="form-label">Time *</label>
              <input
                type="time"
                className={`form-input ${errors.appointmentTime ? 'border-red-400' : ''}`}
                {...register('appointmentTime', { required: 'Select a time' })}
              />
              {errors.appointmentTime && <p className="text-xs text-red-500 mt-1">{errors.appointmentTime.message}</p>}
            </div>

            {/* Reason */}
            <div>
              <label className="form-label">Reason / chief complaint *</label>
              <input
                className={`form-input ${errors.reason ? 'border-red-400' : ''}`}
                placeholder="e.g. Chest pain, Routine check-up"
                {...register('reason', { required: 'Provide a reason' })}
              />
              {errors.reason && <p className="text-xs text-red-500 mt-1">{errors.reason.message}</p>}
            </div>
          </div>

          <div className="flex justify-end mt-5">
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary px-6 py-2.5"
            >
              {saving ? (
                <>
                  <svg className="animate-spin" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                  </svg>
                  Booking…
                </>
              ) : (
                <>
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                  </svg>
                  Book appointment
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Today's appointments table */}
      <div className="card mb-0">
        <div className="flex justify-between items-center mb-4">
          <div>
            <span className="card-title">Today's appointments</span>
            <span className="ml-2 text-xs text-n400">({todayAppts.length} total)</span>
          </div>
          <button onClick={loadAppts} className="btn btn-secondary text-xs py-1 px-2.5">
            <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <polyline points="23 4 23 10 17 10"/>
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
            </svg>
            Refresh
          </button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="w-full border-collapse" style={{ minWidth: '680px' }}>
            <thead>
              <tr>
                {['Patient', 'Doctor', 'Date', 'Time', 'Reason', 'Status', 'Update'].map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-n500 pb-2.5 border-b border-n200 pr-4">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loadingAppts ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-n400">
                    <svg className="animate-spin mx-auto mb-1.5" width="18" height="18" fill="none" stroke="#008C8C" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                    </svg>
                    Loading today's appointments…
                  </td>
                </tr>
              ) : todayAppts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-n400">
                    No appointments scheduled for today.
                  </td>
                </tr>
              ) : (
                todayAppts.map((a) => (
                  <tr key={a.id} className="border-b border-n100 last:border-0 hover:bg-n50 transition-colors">
                    <td className="py-2.5 pr-4 text-sm font-medium text-n800">
                      {a.patientName ?? (a.patient ? patFullName(a.patient) : '—')}
                    </td>
                    <td className="py-2.5 pr-4 text-sm text-n600">
                      {a.doctorName ?? (a.doctor ? `${a.doctor.firstName ?? ''} ${a.doctor.lastName ?? ''}`.trim() : '—')}
                    </td>
                    <td className="py-2.5 pr-4 text-sm text-n600">{a.date ?? a.appointmentDate ?? '—'}</td>
                    <td className="py-2.5 pr-4 text-sm text-n600 font-mono">{a.time ?? a.appointmentTime ?? '—'}</td>
                    <td className="py-2.5 pr-4 text-sm text-n600 max-w-[160px] truncate">{a.reason ?? '—'}</td>
                    <td className="py-2.5 pr-4">
                      <Badge status={a.status ?? 'SCHEDULED'} />
                    </td>
                    <td className="py-2.5">
                      <select
                        value={a.status ?? 'SCHEDULED'}
                        disabled={updatingId === a.id}
                        onChange={(e) => handleStatusUpdate(a.id, e.target.value)}
                        className="form-input text-xs py-1 px-2 w-36"
                      >
                        {APPT_STATUSES.map((s) => (
                          <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase().replace('_', ' ')}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
