/** Friendly placeholder for empty lists, with an optional call to action. */
export default function EmptyState({ icon, title, children, className = '' }) {
  return (
    <div className={`empty-state ${className}`} role="status">
      {icon && <span className="empty-state-icon" aria-hidden="true">{icon}</span>}
      {title && <p className="empty-state-title">{title}</p>}
      {children}
    </div>
  )
}
