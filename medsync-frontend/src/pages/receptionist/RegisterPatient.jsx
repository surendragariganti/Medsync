import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Layout from '../../components/layout/Layout';
import { createPatient } from '../../services/patientService';
import { getDoctors } from '../../services/doctorService';
import { recSidebar } from './RecDashboard';

const BLOOD_GROUPS   = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const GENDERS        = ['Male', 'Female', 'Other', 'Prefer not to say'];
const DEPARTMENTS    = ['OPD', 'IPD', 'Emergency', 'ICU', 'Surgery', 'Cardiology', 'Orthopaedics', 'Neurology', 'Paediatrics', 'Gynaecology', 'Oncology', 'General Medicine'];

export default function RegisterPatient() {
  const [doctors,  setDoctors]  = useState([]);
  const [success,  setSuccess]  = useState(null);   // { patientCode, email }
  const [apiError, setApiError] = useState('');
  const [saving,   setSaving]   = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: { gender: '', bloodGroup: '', department: '' } });

  useEffect(() => {
    getDoctors('ACTIVE')
      .then((r) => setDoctors(r.data))
      .catch(() => {});
  }, []);

  const onSubmit = async (data) => {
    setSaving(true);
    setApiError('');
    setSuccess(null);

    // Convert allergies + chronicConditions from comma-separated strings to arrays
    const payload = {
      ...data,
      allergies: data.allergies
        ? data.allergies.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
      chronicConditions: data.chronicConditions
        ? data.chronicConditions.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
    };

    try {
      const res = await createPatient(payload);
      const patient = res.data;
      setSuccess({
        patientCode: patient.patientCode ?? patient.id,
        email: data.email,
      });
      reset();
    } catch (err) {
      setApiError(err.response?.data?.error ?? err.response?.data?.message ?? 'Failed to register patient. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout sidebarItems={recSidebar}>
      {/* Header */}
      <div className="mb-5">
        <h1 className="text-xl font-bold text-n800 tracking-tight">Register patient</h1>
        <p className="text-sm text-n500 mt-0.5">Fill in both sections to create a new patient record.</p>
      </div>

      {/* Success banner */}
      {success && (
        <div className="flex items-start gap-3 bg-green-50 border border-green-200 rounded-xl p-4 mb-5">
          <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
            <svg width="16" height="16" fill="none" stroke="#16a34a" strokeWidth="2.5" viewBox="0 0 24 24">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <div>
            <div className="text-sm font-semibold text-green-800">Patient registered successfully</div>
            <div className="text-sm text-green-700 mt-0.5">
              Patient code: <span className="font-mono font-bold">{success.patientCode}</span>
            </div>
            <div className="text-xs text-green-600 mt-1">
              Email confirmation sent to <span className="font-medium">{success.email}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSuccess(null)}
            className="ml-auto text-green-500 hover:text-green-700"
          >
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      )}

      {/* Error banner */}
      {apiError && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4 mb-5">
          <svg width="16" height="16" fill="none" stroke="#dc2626" strokeWidth="2" viewBox="0 0 24 24" className="flex-shrink-0 mt-0.5">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <div className="text-sm text-red-700">{apiError}</div>
          <button type="button" onClick={() => setApiError('')} className="ml-auto text-red-400 hover:text-red-600">
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid grid-cols-2 gap-4">
          {/* ── Left column: Personal information ── */}
          <div className="card mb-0">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-7 h-7 rounded-lg bg-p50 flex items-center justify-center">
                <svg width="14" height="14" fill="none" stroke="#008C8C" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                </svg>
              </div>
              <span className="text-sm font-semibold text-n700">Personal information</span>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="form-label">First name *</label>
                <input
                  className={`form-input ${errors.firstName ? 'border-red-400' : ''}`}
                  placeholder="e.g. Aanya"
                  {...register('firstName', { required: 'Required' })}
                />
                {errors.firstName && <p className="text-xs text-red-500 mt-1">{errors.firstName.message}</p>}
              </div>
              <div>
                <label className="form-label">Last name *</label>
                <input
                  className={`form-input ${errors.lastName ? 'border-red-400' : ''}`}
                  placeholder="e.g. Sharma"
                  {...register('lastName', { required: 'Required' })}
                />
                {errors.lastName && <p className="text-xs text-red-500 mt-1">{errors.lastName.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="form-label">Date of birth *</label>
                <input
                  type="date"
                  className={`form-input ${errors.dateOfBirth ? 'border-red-400' : ''}`}
                  {...register('dateOfBirth', { required: 'Required' })}
                />
                {errors.dateOfBirth && <p className="text-xs text-red-500 mt-1">{errors.dateOfBirth.message}</p>}
              </div>
              <div>
                <label className="form-label">Gender *</label>
                <select
                  className={`form-input ${errors.gender ? 'border-red-400' : ''}`}
                  {...register('gender', { required: 'Required' })}
                >
                  <option value="">Select…</option>
                  {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
                {errors.gender && <p className="text-xs text-red-500 mt-1">{errors.gender.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="form-label">Blood group</label>
                <select className="form-input" {...register('bloodGroup')}>
                  <option value="">Select…</option>
                  {BLOOD_GROUPS.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Phone *</label>
                <input
                  type="tel"
                  className={`form-input ${errors.phone ? 'border-red-400' : ''}`}
                  placeholder="+91 98765 43210"
                  {...register('phone', { required: 'Required' })}
                />
                {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>}
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">Email address *</label>
              <input
                type="email"
                className={`form-input ${errors.email ? 'border-red-400' : ''}`}
                placeholder="patient@example.com"
                {...register('email', {
                  required: 'Required',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' },
                })}
              />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
            </div>

            <div className="mb-3">
              <label className="form-label">Address</label>
              <textarea
                rows={2}
                className="form-input resize-none"
                placeholder="Street, City, State, PIN"
                {...register('address')}
              />
            </div>

            <div>
              <label className="form-label">Aadhaar ID</label>
              <input
                className="form-input"
                placeholder="XXXX XXXX XXXX"
                maxLength={14}
                {...register('aadhaarId')}
              />
            </div>
          </div>

          {/* ── Right column: Medical information ── */}
          <div className="card mb-0">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-7 h-7 rounded-lg bg-red-50 flex items-center justify-center">
                <svg width="14" height="14" fill="none" stroke="#dc2626" strokeWidth="2" viewBox="0 0 24 24">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                </svg>
              </div>
              <span className="text-sm font-semibold text-n700">Medical information</span>
            </div>

            <div className="mb-3">
              <label className="form-label">Allergies</label>
              <input
                className="form-input"
                placeholder="Penicillin, Peanuts, Latex  (comma-separated)"
                {...register('allergies')}
              />
              <p className="text-xs text-n400 mt-1">Separate multiple allergies with commas.</p>
            </div>

            <div className="mb-3">
              <label className="form-label">Chronic conditions</label>
              <input
                className="form-input"
                placeholder="Diabetes, Hypertension  (comma-separated)"
                {...register('chronicConditions')}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Assigned doctor</label>
              <select className="form-input" {...register('assignedDoctorId')}>
                <option value="">Select doctor…</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.fullName ?? `${d.firstName ?? ''} ${d.lastName ?? ''}`.trim()} — {d.specialisation}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">Department</label>
              <select className="form-input" {...register('department')}>
                <option value="">Select…</option>
                {DEPARTMENTS.map((dep) => <option key={dep} value={dep}>{dep}</option>)}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">Emergency contact</label>
              <input
                className="form-input"
                placeholder="Name · Relation · Phone"
                {...register('emergencyContact')}
              />
            </div>

            <div className="mb-5">
              <label className="form-label">Insurance number</label>
              <input
                className="form-input"
                placeholder="e.g. INS-2024-XXXXXX"
                {...register('insuranceNo')}
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary w-full justify-center py-2.5 text-sm font-semibold"
            >
              {saving ? (
                <>
                  <svg className="animate-spin" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                  </svg>
                  Registering…
                </>
              ) : (
                <>
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                  </svg>
                  Register patient
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </Layout>
  );
}
