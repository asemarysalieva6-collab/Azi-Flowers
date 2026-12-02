import { useEffect, useRef } from 'react'

export default function useEscapeKey(active, onEscape) {
  const handlerRef = useRef(onEscape)
  handlerRef.current = onEscape

  useEffect(() => {
    if (!active) return undefined
    const listener = (event) => {
      if (event.key === 'Escape') handlerRef.current(event)
    }
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [active])
}
