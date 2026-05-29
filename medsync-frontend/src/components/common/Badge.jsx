export default function Badge({ status, children, className = '' }) {
  const variants = {
    ACTIVE: 'badge-success', success: 'badge-success',
    DONE: 'badge-success',
    ON_LEAVE: 'badge-warning', warning: 'badge-warning',
    SCHEDULED: 'badge-navy', pending: 'badge-navy',
    IN_PROGRESS: 'badge-info', info: 'badge-info',
    CANCELLED: 'badge-danger', danger: 'badge-danger',
    CRITICAL: 'badge-danger',
    FREE: 'badge-success',
    OCCUPIED: 'badge-danger',
    RESERVED: 'badge-warning',
    MAINTENANCE: 'text-n400 bg-n100',
    teal: 'badge-teal', navy: 'badge-navy',
  };
  const cls = variants[status] || 'badge-navy';
  return (
    <span className={`badge ${cls} ${className}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current inline-block" />
      {children || status}
    </span>
  );
}
