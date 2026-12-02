import { useEffect, useState } from 'react'

/** Two-step destructive button: first click arms it, second click confirms. */
export default function ConfirmButton({ onConfirm, children, confirmLabel = 'Точно удалить?', className = 'delete-post', disabled }) {
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    if (!armed) return undefined
    const timeout = window.setTimeout(() => setArmed(false), 3500)
    return () => window.clearTimeout(timeout)
  }, [armed])

  return (
    <button
      type="button"
      className={`${className} ${armed ? 'is-armed' : ''}`}
      disabled={disabled}
      onClick={() => {
        if (armed) {
          setArmed(false)
          onConfirm()
        } else setArmed(true)
      }}
    >
      {armed ? confirmLabel : children}
    </button>
  )
}
