import { usePreferences } from '../../context/PreferencesContext.jsx'
import { useToast } from '../../context/ToastContext.jsx'

export default function Toast() {
  const { toast, dismissToast } = useToast()
  const { t } = usePreferences()
  if (!toast) return null

  const values = toast.values?.name ? { ...toast.values, name: t(toast.values.name) } : toast.values
  return (
    <div key={toast.id} className={`cart-toast ${toast.kind}`} role="status" aria-live="polite" onClick={dismissToast}>
      <span>{toast.kind === 'success' ? '✓' : '!'}</span>
      {t(toast.message, values)}
      <i className="toast-timer" aria-hidden="true" />
    </div>
  )
}
