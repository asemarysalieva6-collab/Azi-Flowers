import { useEffect, useState } from 'react'

const PETALS = [0, 1, 2, 3, 4, 5, 6, 7]

/** Blooming intro; marks <html> as loaded so hero entrance animations start. */
export default function Preloader() {
  // Skipped for staff screens and for users who prefer reduced motion.
  const [phase, setPhase] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches || /^\/(admin|login)/.test(window.location.pathname)
      ? 'gone'
      : 'show')

  useEffect(() => {
    const root = document.documentElement
    if (phase === 'gone') {
      root.classList.add('is-loaded')
      return undefined
    }
    const hide = window.setTimeout(() => {
      setPhase('hide')
      root.classList.add('is-loaded')
    }, 1450)
    const remove = window.setTimeout(() => setPhase('gone'), 2250)
    return () => {
      window.clearTimeout(hide)
      window.clearTimeout(remove)
    }
    // Runs once per page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (phase === 'gone') return null
  return (
    <div className={`preloader ${phase === 'hide' ? 'is-hidden' : ''}`} aria-hidden="true">
      <svg className="preloader-bloom" viewBox="-60 -60 120 120">
        {PETALS.map((index) => (
          <g key={index} transform={`rotate(${index * 45})`}>
            <path className="preloader-petal" style={{ '--i': index }} d="M0 0 C -15 -16 -13 -40 0 -52 C 13 -40 15 -16 0 0 Z" />
          </g>
        ))}
        <circle className="preloader-core" r="7" />
      </svg>
      <span className="preloader-word">azi<small>flowers</small></span>
    </div>
  )
}
