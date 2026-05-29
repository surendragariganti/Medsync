export default function MetricCard({ icon, value, label, delta, deltaType = 'up', iconBg = 'bg-p50 text-p500' }) {
  return (
    <div className="card mb-0">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${iconBg}`}>
        {icon}
      </div>
      <div className="text-2xl font-bold text-n800 tracking-tight">{value}</div>
      <div className="text-xs text-n500 mt-0.5">{label}</div>
      {delta && (
        <div className={`text-xs mt-1.5 font-medium ${deltaType === 'up' ? 'text-green-600' : 'text-red-500'}`}>
          {deltaType === 'up' ? '↑' : '↓'} {delta}
        </div>
      )}
    </div>
  );
}
