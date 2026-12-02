import { useState } from 'react'

/**
 * Current status pill + one-click "next step" buttons + a select for corrections.
 * `onChange(status)` must return a promise.
 */
export default function StatusControl({ status, config, onChange }) {
  const [pending, setPending] = useState('')
  const [error, setError] = useState('')
  const current = config[status] ?? { label: status, tone: 'new', next: [] }

  async function apply(next) {
    if (!next || next === status) return
    setPending(next)
    setError('')
    try {
      await onChange(next)
    } catch (changeError) {
      setError(changeError.message || 'Не удалось изменить статус.')
    } finally {
      setPending('')
    }
  }

  return (
    <div className="status-control">
      <span className={`status-badge tone-${current.tone}`}>{current.label}</span>
      <div className="status-actions">
        {current.next.map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={value === 'cancelled' ? 'status-cancel' : 'status-next'}
            disabled={Boolean(pending)}
            onClick={() => apply(value)}
          >
            {pending === value ? '…' : label}
          </button>
        ))}
        <select aria-label="Изменить статус вручную" value={status} disabled={Boolean(pending)} onChange={(event) => apply(event.target.value)}>
          {Object.entries(config).map(([value, entry]) => <option key={value} value={value}>{entry.label}</option>)}
        </select>
      </div>
      {error && <p className="form-message">{error}</p>}
    </div>
  )
}
