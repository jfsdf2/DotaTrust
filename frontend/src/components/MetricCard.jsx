export default function MetricCard({ label, value, suffix = '' }) {
  return (
    <div className="metric-card">
      <span className="muted">{label}</span>
      <strong>{value ?? '—'}{value !== null && value !== undefined ? suffix : ''}</strong>
    </div>
  );
}
