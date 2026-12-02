import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function StatCard({ icon: Icon, label, value, hint, to, tone = 'rose', index = 0 }) {
  return (
    <Link className={`admin-stat admin-stat-${tone}`} to={to} style={{ '--i': index }}>
      <span className="admin-stat-icon"><Icon size={20} strokeWidth={1.8} aria-hidden="true" /></span>
      <span className="admin-stat-label">{label}</span>
      <strong className="admin-stat-value">{value}</strong>
      {hint && <span className="admin-stat-hint">{hint}</span>}
      <ArrowUpRight className="admin-stat-arrow" size={16} aria-hidden="true" />
    </Link>
  )
}
