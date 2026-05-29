import { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/layout/Layout';
import Badge from '../../components/common/Badge';
import { adminSidebar } from './AdminDashboard';
import {
  getDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor,
} from '../../services/doctorService';

// ── Constants ─────────────────────────────────────────────────────────────────
const SPECIALISATIONS = [
  'Cardiology',
  'Orthopaedics',
  'Dermatology',
  'Neurology',
  'General Medicine',
  'Paediatrics',
  'Gynaecology',
  'Oncology',
  'Radiology',
  'Psychiatry',
  'ENT',
  'Ophthalmology',
  'Urology',
  'Nephrology',
  'Gastroenterology',
];

const DEPARTMENTS = [
  'OPD',
  'IPD',
  'Emergency',
  'ICU',
  'Surgery',
  'Radiology',
  'Pharmacy',
  'Pathology',
];

const STATUSES = ['ACTIVE', 'ON_LEAVE', 'INACTIVE'];

const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  specialisation: '',
  department: '',
  phone: '',
  email: '',
  qualification: '',
  status: 'ACTIVE',
};

// ── Helper ────────────────────────────────────────────────────────────────────
function doctorFullName(d) {
  if (d.fullName) return d.fullName;
  return `${d.firstName ?? ''} ${d.lastName ?? ''}`.trim();
}

// ── Modal component ───────────────────────────────────────────────────────────
function DoctorModal({ doctor, onClose, onSaved }) {
  const isEdit = Boolean(doctor?.id);
  const [form, setForm] = useState(
    isEdit
      ? {
          firstName: doctor.firstName ?? '',
          lastName: doctor.lastName ?? '',
          specialisation: doctor.specialisation ?? '',
          department: doctor.department ?? '',
          phone: doctor.phone ?? '',
          email: doctor.email ?? '',
          qualification: doctor.qualification ?? '',
          status: doctor.status ?? 'ACTIVE',
        }
      : { ...EMPTY_FORM }
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (isEdit) {
        await updateDoctor(doctor.id, form);
      } else {
        await createDoctor(form);
      }
      onSaved();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save doctor. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // Close on backdrop click
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      onClick={handleBackdropClick}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(6,15,33,.65)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 50,
        padding: '24px',
      }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '560px',
          maxHeight: '90vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 24px 64px rgba(0,0,0,.18)',
        }}
      >
        {/* Modal header */}
        <div
          style={{
            padding: '20px 24px 16px',
            borderBottom: '1px solid #E2E8EF',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexShrink: 0,
          }}
        >
          <div>
            <div style={{ fontSize: '16px', fontWeight: '700', color: '#1A2530' }}>
              {isEdit ? 'Edit doctor' : 'Add new doctor'}
            </div>
            <div style={{ fontSize: '12px', color: '#6B7D8E', marginTop: '2px' }}>
              {isEdit ? `Editing ${doctorFullName(doctor)}` : 'Fill in details to register a new doctor'}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              border: '1px solid #E2E8EF',
              background: '#F8FAFB',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#6B7D8E',
              flexShrink: 0,
            }}
          >
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Modal body */}
        <form
          onSubmit={handleSubmit}
          style={{ padding: '20px 24px', overflowY: 'auto', flex: 1 }}
        >
          {error && (
            <div
              style={{
                background: '#FFF1EE',
                border: '1px solid #FECDC7',
                borderRadius: '8px',
                padding: '10px 14px',
                fontSize: '13px',
                color: '#C0392B',
                marginBottom: '16px',
              }}
            >
              {error}
            </div>
          )}

          {/* Name row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
            <div>
              <label className="form-label">First name *</label>
              <input
                className="form-input"
                value={form.firstName}
                onChange={set('firstName')}
                required
                placeholder="e.g. Sarah"
              />
            </div>
            <div>
              <label className="form-label">Last name *</label>
              <input
                className="form-input"
                value={form.lastName}
                onChange={set('lastName')}
                required
                placeholder="e.g. Johnson"
              />
            </div>
          </div>

          {/* Email */}
          <div style={{ marginBottom: '14px' }}>
            <label className="form-label">Email address *</label>
            <input
              type="email"
              className="form-input"
              value={form.email}
              onChange={set('email')}
              required
              placeholder="doctor@medsync.hospital"
            />
          </div>

          {/* Specialisation + Department */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
            <div>
              <label className="form-label">Specialisation *</label>
              <select
                className="form-input"
                value={form.specialisation}
                onChange={set('specialisation')}
                required
              >
                <option value="">Select…</option>
                {SPECIALISATIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Department</label>
              <select
                className="form-input"
                value={form.department}
                onChange={set('department')}
              >
                <option value="">Select…</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Qualification + Phone */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
            <div>
              <label className="form-label">Qualification</label>
              <input
                className="form-input"
                value={form.qualification}
                onChange={set('qualification')}
                placeholder="e.g. MBBS, MD"
              />
            </div>
            <div>
              <label className="form-label">Phone</label>
              <input
                className="form-input"
                value={form.phone}
                onChange={set('phone')}
                placeholder="+91 98765 43210"
              />
            </div>
          </div>

          {/* Status */}
          <div style={{ marginBottom: '6px' }}>
            <label className="form-label">Status</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, status: s }))}
                  style={{
                    flex: 1,
                    padding: '7px 10px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    border:
                      form.status === s
                        ? s === 'ACTIVE'
                          ? '1.5px solid #16a34a'
                          : s === 'ON_LEAVE'
                          ? '1.5px solid #d97706'
                          : '1.5px solid #6B7D8E'
                        : '1px solid #E2E8EF',
                    background:
                      form.status === s
                        ? s === 'ACTIVE'
                          ? '#f0fdf4'
                          : s === 'ON_LEAVE'
                          ? '#fffbeb'
                          : '#F8FAFB'
                        : '#fff',
                    color:
                      form.status === s
                        ? s === 'ACTIVE'
                          ? '#16a34a'
                          : s === 'ON_LEAVE'
                          ? '#d97706'
                          : '#6B7D8E'
                        : '#6B7D8E',
                  }}
                >
                  {s === 'ON_LEAVE' ? 'On leave' : s.charAt(0) + s.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>
        </form>

        {/* Modal footer */}
        <div
          style={{
            padding: '14px 24px',
            borderTop: '1px solid #E2E8EF',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px',
            flexShrink: 0,
          }}
        >
          <button type="button" onClick={onClose} className="btn btn-secondary">
            Cancel
          </button>
          <button
            type="submit"
            form=""
            onClick={handleSubmit}
            disabled={saving}
            className="btn btn-primary"
          >
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add doctor'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Delete confirm dialog ─────────────────────────────────────────────────────
function DeleteConfirm({ doctor, onClose, onDeleted }) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      await deleteDoctor(doctor.id);
      onDeleted();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete. Please try again.');
      setDeleting(false);
    }
  };

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(6,15,33,.65)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 60,
        padding: '24px',
      }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: '14px',
          width: '100%',
          maxWidth: '400px',
          padding: '28px',
          boxShadow: '0 20px 60px rgba(0,0,0,.16)',
        }}
      >
        <div
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '10px',
            background: '#FFF1EE',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px',
          }}
        >
          <svg width="20" height="20" fill="none" stroke="#ef4444" strokeWidth="2" viewBox="0 0 24 24">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          </svg>
        </div>
        <div style={{ fontSize: '16px', fontWeight: '700', color: '#1A2530', marginBottom: '8px' }}>
          Remove doctor
        </div>
        <div style={{ fontSize: '13px', color: '#6B7D8E', marginBottom: '20px', lineHeight: '1.6' }}>
          Are you sure you want to remove <strong>{doctorFullName(doctor)}</strong>? This action cannot
          be undone.
        </div>
        {error && (
          <div
            style={{
              fontSize: '13px',
              color: '#ef4444',
              background: '#FFF1EE',
              border: '1px solid #FECDC7',
              borderRadius: '8px',
              padding: '8px 12px',
              marginBottom: '16px',
            }}
          >
            {error}
          </div>
        )}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-secondary"
            style={{ flex: 1 }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="btn btn-danger"
            style={{ flex: 1 }}
          >
            {deleting ? 'Removing…' : 'Yes, remove'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modal state
  const [modalDoctor, setModalDoctor] = useState(null); // null = closed, {} = new, {id,...} = edit
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const r = await getDoctors();
      setDoctors(r.data);
    } catch {
      // silently fail; table will show empty state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const openAdd = () => {
    setModalDoctor({});
    setModalOpen(true);
  };

  const openEdit = (doc) => {
    setModalDoctor(doc);
    setModalOpen(true);
  };

  const handleModalSaved = () => {
    setModalOpen(false);
    setModalDoctor(null);
    fetchDoctors();
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setModalDoctor(null);
  };

  const handleDeletedOrClose = (refetch = false) => {
    setDeleteTarget(null);
    if (refetch) fetchDoctors();
  };

  // Filtering
  const filtered = doctors.filter((d) => {
    const name = doctorFullName(d).toLowerCase();
    const spec = (d.specialisation ?? '').toLowerCase();
    const matchSearch =
      !search || name.includes(search.toLowerCase()) || spec.includes(search.toLowerCase());
    const matchStatus = statusFilter === 'ALL' || d.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <Layout sidebarItems={adminSidebar}>
      {/* Page header */}
      <div className="flex justify-between items-start mb-5">
        <div>
          <h1 className="text-xl font-bold text-n800 tracking-tight">Doctors</h1>
          <p className="text-sm text-n500 mt-0.5">
            {doctors.length} doctors registered · manage the hospital roster
          </p>
        </div>
        <button className="btn btn-primary text-sm" onClick={openAdd}>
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

      {/* Filters bar */}
      <div className="card mb-4">
        <div className="flex items-center gap-3">
          {/* Search */}
          <div style={{ position: 'relative', flex: 1, maxWidth: '320px' }}>
            <svg
              style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
              width="14"
              height="14"
              fill="none"
              stroke="#6B7D8E"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              className="form-input"
              style={{ paddingLeft: '32px' }}
              placeholder="Search by name or specialisation…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Status filter pills */}
          <div className="flex gap-2 ml-auto">
            {['ALL', 'ACTIVE', 'ON_LEAVE', 'INACTIVE'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={`btn text-xs py-1.5 px-3 ${statusFilter === s ? 'btn-primary' : 'btn-secondary'}`}
              >
                {s === 'ALL' ? 'All' : s === 'ON_LEAVE' ? 'On leave' : s.charAt(0) + s.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Doctors table */}
      <div className="card mb-0">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {['Doctor', 'Specialisation', 'Department', 'Qualification', 'Phone', 'Status', ''].map(
                (h) => (
                  <th
                    key={h}
                    className="text-left text-xs font-semibold text-n500 pb-3 border-b border-n200 pr-4"
                  >
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-sm text-n400">
                  <div className="flex flex-col items-center gap-2">
                    <svg
                      className="animate-spin"
                      width="20"
                      height="20"
                      fill="none"
                      stroke="#008C8C"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                    </svg>
                    <span>Loading doctors…</span>
                  </div>
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-sm text-n400">
                  {search || statusFilter !== 'ALL'
                    ? 'No doctors match your filters.'
                    : 'No doctors found. Click "Add doctor" to get started.'}
                </td>
              </tr>
            ) : (
              filtered.map((d) => (
                <tr
                  key={d.id}
                  className="border-b border-n100 last:border-0 hover:bg-n50 transition-colors duration-100"
                >
                  {/* Doctor name + email */}
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2.5">
                      <div
                        style={{
                          width: '34px',
                          height: '34px',
                          borderRadius: '50%',
                          background: '#e0f4f4',
                          color: '#008C8C',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '12px',
                          fontWeight: '700',
                          flexShrink: 0,
                        }}
                      >
                        {doctorFullName(d)
                          .split(' ')
                          .slice(0, 2)
                          .map((n) => n[0])
                          .join('')
                          .toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-n800">{doctorFullName(d)}</div>
                        <div className="text-xs text-n400">{d.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-sm text-n700">{d.specialisation || '—'}</td>
                  <td className="py-3 pr-4 text-sm text-n600">{d.department || '—'}</td>
                  <td className="py-3 pr-4 text-sm text-n600">{d.qualification || '—'}</td>
                  <td className="py-3 pr-4 text-sm text-n600 font-mono text-xs">{d.phone || '—'}</td>
                  <td className="py-3 pr-4">
                    <Badge status={d.status} />
                  </td>
                  {/* Actions */}
                  <td className="py-3">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => openEdit(d)}
                        className="btn btn-secondary text-xs py-1 px-2.5"
                        title="Edit doctor"
                      >
                        <svg
                          width="12"
                          height="12"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(d)}
                        className="btn btn-danger text-xs py-1 px-2.5"
                        title="Remove doctor"
                      >
                        <svg
                          width="12"
                          height="12"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                        </svg>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Table footer count */}
        {!loading && filtered.length > 0 && (
          <div className="pt-3 border-t border-n100 mt-1 text-xs text-n400">
            Showing {filtered.length} of {doctors.length} doctor{doctors.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <DoctorModal
          doctor={modalDoctor}
          onClose={handleModalClose}
          onSaved={handleModalSaved}
        />
      )}

      {/* Delete Confirm Dialog */}
      {deleteTarget && (
        <DeleteConfirm
          doctor={deleteTarget}
          onClose={() => handleDeletedOrClose(false)}
          onDeleted={() => handleDeletedOrClose(true)}
        />
      )}
    </Layout>
  );
}
