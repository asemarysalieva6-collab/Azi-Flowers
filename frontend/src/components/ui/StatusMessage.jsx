/** Polite live region for form/list status text. */
export default function StatusMessage({ message, kind = '', className = 'form-message' }) {
  return (
    <p className={`${className} ${kind}`} role="status" aria-live="polite">{message}</p>
  )
}
