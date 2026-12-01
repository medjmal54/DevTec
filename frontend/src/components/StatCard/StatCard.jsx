import './StatCard.css';

export default function StatCard({ label, value, highlight = false }) {
  return (
    <article className={`dashboard-stat${highlight ? ' dashboard-stat--highlight' : ''}`}>
      <p className="dashboard-stat__label">{label}</p>
      <strong className="dashboard-stat__value">{value}</strong>
    </article>
  )
}