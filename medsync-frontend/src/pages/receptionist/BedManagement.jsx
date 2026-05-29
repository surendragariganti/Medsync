import { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/layout/Layout';
import Badge from '../../components/common/Badge';
import { getBeds, getBedSummary, assignBed, releaseBed, updateBedStatus, getPatients } from '../../services/patientService';
import { recSidebar } from './RecDashboard';

const STATUS_CONFIG = {
  FREE:        { bg: 'bg-green-50',  border: 'border-green-300',  text: 'text-green-700',  label: 'Free' },
  OCCUPIED:    { bg: 'bg-red-50',    border: 'border-red-300',    text: 'text-red-700',    label: 'Occupied' },
  RESERVED:    { bg: 'bg-yellow-50', border: 'border-yellow-300', text: 'text-yellow-700', label: 'Reserved' },
  MAINTENANCE: { bg: 'bg-n100',      border: 'border-n300',       text: 'text-n500',       label: 'Maintenance' },
};

const ALL_STATUSES = ['FREE', 'OCCUPIED', 'RESERVED', 'MAINTENANCE'];

export default function BedManagement() {
  const [beds,      setBeds]      = useState([]);
  const [summary,   setSummary]   = useState({});
  const [patients,  setPatients]  = useState([]);
  const [loading,   setLoading]   = useState(true);

  // Dialog state
  const [selected,       setSelected]       = useState(null);   // bed object
  const [dialogType,     setDialogType]     = useState(null);   // 'release' | 'assign' | 'status'
  const [patientSearch,  setPatientSearch]  = useState('');
  const [actionBusy,     setActionBusy]     = useState(false);
  const [actionError,    setActionError]    = useState('');
  const [toast,          setToast]          = useState('');

  // Filter
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterWard,   setFilterWard]   = useState('ALL');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [bedsRes, sumRes] = await Promise.all([getBeds(), getBedSummary()]);
      setBeds(Array.isArray(bedsRes.data) ? bedsRes.data : bedsRes.data.beds ?? []);
      setSummary(sumRes.data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    getPatients()
      .then((r) => setPatients(Array.isArray(r.data) ? r.data : r.data.patients ?? []))
      .catch(() => {});
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const openRelease = (bed) => { setSelected(bed); setDialogType('release'); setActionError(''); };
  const openAssign  = (bed) => { setSelected(bed); setDialogType('assign');  setPatientSearch(''); setActionError(''); };
  const openStatus  = (bed) => { setSelected(bed); setDialogType('status');  setActionError(''); };
  const closeDialog = ()    => { setSelected(null); setDialogType(null); setActionError(''); };

  const handleRelease = async () => {
    setActionBusy(true); setActionError('');
    try {
      await releaseBed(selected.id);
      showToast(`Bed ${selected.bedNumber} released successfully.`);
      closeDialog(); load();
    } catch (e) {
      setActionError(e.response?.data?.error ?? 'Failed to release bed.');
    } finally { setActionBusy(false); }
  };

  const handleAssign = async (patientId) => {
    setActionBusy(true); setActionError('');
    try {
      await assignBed(selected.id, patientId);
      showToast(`Bed ${selected.bedNumber} assigned.`);
      closeDialog(); load();
    } catch (e) {
      setActionError(e.response?.data?.error ?? 'Failed to assign bed.');
      setActionBusy(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    setActionBusy(true); setActionError('');
    try {
      await updateBedStatus(selected.id, newStatus);
      showToast(`Bed ${selected.bedNumber} status updated to ${newStatus}.`);
      closeDialog(); load();
    } catch (e) {
      setActionError(e.response?.data?.error ?? 'Failed to update status.');
      setActionBusy(false);
    }
  };

  // Derived lists
  const wards = ['ALL', ...Array.from(new Set(beds.map((b) => b.ward ?? b.wardName).filter(Boolean)))];
  const filtered = beds.filter((b) => {
    const matchStatus = filterStatus === 'ALL' || b.status === filterStatus;
    const matchWard   = filterWard   === 'ALL' || (b.ward ?? b.wardName) === filterWard;
    return matchStatus && matchWard;
  });

  const filteredPatients = patients.filter((p) => {
    const name = `${p.firstName ?? ''} ${p.lastName ?? ''}`.toLowerCase();
    const code = (p.patientCode ?? '').toLowerCase();
    const q = patientSearch.toLowerCase();
    return !q || name.includes(q) || code.includes(q);
  });

  return (
    <Layout sidebarItems={recSidebar}>
      {/* Header */}
      <div className="flex justify-between items-start mb-5">
        <div>
          <h1 className="text-xl font-bold text-n800 tracking-tight">Bed management</h1>
          <p className="text-sm text-n500 mt-0.5">Click a bed cell to assign, release or change its status.</p>
        </div>
        <button onClick={load} className="btn btn-secondary text-sm">
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <polyline points="23 4 23 10 17 10"/>
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
          </svg>
          Refresh
        </button>
      </div>

      {/* Summary badges */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        {[
          { l: 'Free',        v: summary.free        ?? 0, s: 'FREE',        icon: '✓' },
          { l: 'Occupied',    v: summary.occupied    ?? 0, s: 'OCCUPIED',    icon: '●' },
          { l: 'Reserved',    v: summary.reserved    ?? 0, s: 'RESERVED',    icon: '◐' },
          { l: 'Maintenance', v: summary.maintenance ?? 0, s: 'MAINTENANCE', icon: '⚙' },
        ].map((s) => {
          const cfg = STATUS_CONFIG[s.s];
          return (
            <button
              key={s.s}
              type="button"
              onClick={() => setFilterStatus(filterStatus === s.s ? 'ALL' : s.s)}
              className={`card mb-0 text-left transition-all duration-150 hover:shadow-md ${
                filterStatus === s.s ? `${cfg.bg} ${cfg.border} border-2` : 'border border-n200'
              }`}
            >
              <div className={`text-2xl font-bold ${cfg.text}`}>{s.v}</div>
              <div className="text-xs text-n500 mt-0.5">{s.l} beds</div>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="card mb-4 py-3">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-xs text-n500 font-medium">Filter:</span>
          <div className="flex gap-1.5 flex-wrap">
            {['ALL', ...ALL_STATUSES].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilterStatus(s)}
                className={`btn text-xs py-1 px-2.5 ${filterStatus === s ? 'btn-primary' : 'btn-secondary'}`}
              >
                {s === 'ALL' ? 'All statuses' : s.charAt(0) + s.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
          {wards.length > 1 && (
            <>
              <span className="text-n300 text-sm">|</span>
              <div className="flex gap-1.5 flex-wrap">
                {wards.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setFilterWard(w)}
                    className={`btn text-xs py-1 px-2.5 ${filterWard === w ? 'btn-primary' : 'btn-secondary'}`}
                  >
                    {w === 'ALL' ? 'All wards' : w}
                  </button>
                ))}
              </div>
            </>
          )}
          <span className="ml-auto text-xs text-n400">{filtered.length} beds shown</span>
        </div>
      </div>

      {/* Bed grid */}
      <div className="card mb-0">
        <div className="card-title mb-4">Bed grid</div>
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 text-n400">
            <svg className="animate-spin mb-3" width="24" height="24" fill="none" stroke="#008C8C" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
            </svg>
            <span className="text-sm">Loading beds…</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-sm text-n400">No beds match the current filters.</div>
        ) : (
          <div className="grid gap-2.5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))' }}>
            {filtered.map((bed) => {
              const cfg = STATUS_CONFIG[bed.status] ?? STATUS_CONFIG.FREE;
              const isClickable = bed.status === 'OCCUPIED' || bed.status === 'FREE' || bed.status === 'MAINTENANCE';
              return (
                <button
                  key={bed.id}
                  type="button"
                  onClick={() => {
                    if (bed.status === 'OCCUPIED')    openRelease(bed);
                    else if (bed.status === 'FREE')   openAssign(bed);
                    else                              openStatus(bed);
                  }}
                  title={isClickable ? `Click to manage bed ${bed.bedNumber}` : bed.bedNumber}
                  className={`
                    rounded-xl border p-3 text-left transition-all duration-150
                    hover:shadow-md hover:-translate-y-0.5 active:translate-y-0
                    ${cfg.bg} ${cfg.border}
                  `}
                >
                  <div className={`text-base font-bold ${cfg.text}`}>{bed.bedNumber}</div>
                  {bed.ward && <div className="text-xs text-n400 mt-0.5 truncate">{bed.ward}</div>}
                  <div className={`text-xs font-semibold mt-1.5 ${cfg.text}`}>{cfg.label}</div>
                  {bed.status === 'OCCUPIED' && bed.patientName && (
                    <div className="text-xs text-n500 mt-1 truncate">{bed.patientName}</div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Legend */}
        <div className="flex items-center gap-4 mt-5 pt-4 border-t border-n100">
          <span className="text-xs text-n400 font-medium">Legend:</span>
          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
            <div key={key} className="flex items-center gap-1.5">
              <div className={`w-3 h-3 rounded-sm ${cfg.bg} border ${cfg.border}`} />
              <span className="text-xs text-n500">{cfg.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Modals ── */}
      {selected && dialogType && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) closeDialog(); }}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(6,15,33,.6)',
            backdropFilter: 'blur(3px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 50, padding: '24px',
          }}
        >
          <div style={{
            background: '#fff', borderRadius: '16px',
            width: '100%', maxWidth: '440px',
            boxShadow: '0 24px 64px rgba(0,0,0,.18)',
            overflow: 'hidden',
          }}>
            {/* Modal header */}
            <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid #E2E8EF', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '16px', fontWeight: '700', color: '#1A2530' }}>
                  {dialogType === 'release' && `Release bed ${selected.bedNumber}`}
                  {dialogType === 'assign'  && `Assign bed ${selected.bedNumber}`}
                  {dialogType === 'status'  && `Update bed ${selected.bedNumber}`}
                </div>
                <div style={{ fontSize: '12px', color: '#6B7D8E', marginTop: '2px' }}>
                  {selected.ward && `Ward: ${selected.ward} · `}Current: <Badge status={selected.status} />
                </div>
              </div>
              <button onClick={closeDialog} style={{ width: '30px', height: '30px', borderRadius: '8px', border: '1px solid #E2E8EF', background: '#F8FAFB', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="12" height="12" fill="none" stroke="#6B7D8E" strokeWidth="2.5" viewBox="0 0 24 24">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            {/* Modal body */}
            <div style={{ padding: '20px 24px' }}>
              {actionError && (
                <div style={{ background: '#FFF1EE', border: '1px solid #FECDC7', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', color: '#dc2626', marginBottom: '14px' }}>
                  {actionError}
                </div>
              )}

              {/* Release */}
              {dialogType === 'release' && (
                <div>
                  <p style={{ fontSize: '13px', color: '#4A5A6A', marginBottom: '20px', lineHeight: '1.7' }}>
                    Release bed <strong>{selected.bedNumber}</strong>? This will mark it as <strong>Free</strong> and unlink the current patient.
                  </p>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button type="button" onClick={closeDialog} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
                    <button type="button" onClick={handleRelease} disabled={actionBusy} className="btn btn-primary" style={{ flex: 1 }}>
                      {actionBusy ? 'Releasing…' : 'Release bed'}
                    </button>
                  </div>
                </div>
              )}

              {/* Assign — patient search */}
              {dialogType === 'assign' && (
                <div>
                  <div style={{ position: 'relative', marginBottom: '10px' }}>
                    <svg style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} width="14" height="14" fill="none" stroke="#6B7D8E" strokeWidth="2" viewBox="0 0 24 24">
                      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                    </svg>
                    <input
                      autoFocus
                      className="form-input"
                      style={{ paddingLeft: '32px' }}
                      placeholder="Search patient by name or code…"
                      value={patientSearch}
                      onChange={(e) => setPatientSearch(e.target.value)}
                    />
                  </div>
                  <div style={{ maxHeight: '220px', overflowY: 'auto', borderRadius: '8px', border: '1px solid #E2E8EF' }}>
                    {filteredPatients.length === 0 ? (
                      <div style={{ padding: '20px', textAlign: 'center', color: '#9AAABB', fontSize: '13px' }}>No patients found.</div>
                    ) : (
                      filteredPatients.slice(0, 20).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          disabled={actionBusy}
                          onClick={() => handleAssign(p.id)}
                          style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '10px 14px', borderBottom: '1px solid #F1F4F7', background: 'none', cursor: 'pointer', textAlign: 'left' }}
                          className="hover:bg-n50 transition-colors duration-100"
                        >
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#e0f4f4', color: '#008C8C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700', flexShrink: 0 }}>
                            {`${p.firstName?.[0] ?? ''}${p.lastName?.[0] ?? ''}`.toUpperCase() || '?'}
                          </div>
                          <div>
                            <div style={{ fontSize: '13px', fontWeight: '600', color: '#1A2530' }}>
                              {p.firstName} {p.lastName}
                            </div>
                            {p.patientCode && <div style={{ fontSize: '11px', color: '#9AAABB', fontFamily: 'monospace' }}>{p.patientCode}</div>}
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                  <button type="button" onClick={closeDialog} className="btn btn-secondary w-full mt-3 justify-center">Cancel</button>
                </div>
              )}

              {/* Status change */}
              {dialogType === 'status' && (
                <div>
                  <p style={{ fontSize: '13px', color: '#4A5A6A', marginBottom: '14px' }}>Select a new status for bed <strong>{selected.bedNumber}</strong>:</p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
                    {ALL_STATUSES.filter((s) => s !== selected.status).map((s) => {
                      const cfg = STATUS_CONFIG[s];
                      return (
                        <button
                          key={s}
                          type="button"
                          disabled={actionBusy}
                          onClick={() => handleStatusChange(s)}
                          style={{ padding: '12px', borderRadius: '10px', border: `1.5px solid` }}
                          className={`${cfg.bg} ${cfg.border} ${cfg.text} text-sm font-semibold transition-opacity hover:opacity-80`}
                        >
                          {cfg.label}
                        </button>
                      );
                    })}
                  </div>
                  <button type="button" onClick={closeDialog} className="btn btn-secondary w-full justify-center">Cancel</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: '24px', right: '24px',
          background: '#008C8C', color: '#fff',
          borderRadius: '10px', padding: '12px 18px',
          fontSize: '13px', fontWeight: '500',
          boxShadow: '0 8px 24px rgba(0,140,140,.35)',
          zIndex: 100,
          display: 'flex', alignItems: 'center', gap: '8px',
        }}>
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          {toast}
        </div>
      )}
    </Layout>
  );
}
