import StatusMessage from '../ui/StatusMessage.jsx'

/** Card with a heading, item count, optional toolbar and status line. */
export default function AdminPanel({ id, title, count, actions, status, intro, className = '', children }) {
  return (
    <section className={`posts-card ${className}`} aria-labelledby={id}>
      <div className="posts-heading">
        <h2 id={id}>{title}{count !== undefined && <span className="admin-count">{count}</span>}</h2>
        {actions && <div className="admin-panel-actions">{actions}</div>}
      </div>
      {intro && <p className="page-intro">{intro}</p>}
      {children}
      <StatusMessage message={status} />
    </section>
  )
}

/** Status text for a list that may still be loading or be empty. */
export const listStatus = (items, visible, { loading, empty, noMatch = 'Ничего не найдено.' }) =>
  !items ? loading : items.length === 0 ? empty : visible.length === 0 ? noMatch : ''
