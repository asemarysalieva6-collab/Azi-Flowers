import { useState } from 'react'

/** Decorative falling petals, generated once per mount. */
export default function PetalRain({ count = 16 }) {
  const [petals] = useState(() => Array.from({ length: count }, (_, index) => ({
    id: index,
    left: Math.random() * 100,
    size: 9 + Math.random() * 14,
    duration: 9 + Math.random() * 9,
    delay: -Math.random() * 18,
    sway: 30 + Math.random() * 80,
    spin: 180 + Math.random() * 540,
    tone: index % 3,
  })))

  return (
    <div className="petal-rain" aria-hidden="true">
      {petals.map((petal) => (
        <span
          key={petal.id}
          className={`petal petal-tone-${petal.tone}`}
          style={{
            left: `${petal.left}%`,
            width: `${petal.size}px`,
            height: `${petal.size * 0.78}px`,
            animationDuration: `${petal.duration}s`,
            animationDelay: `${petal.delay}s`,
            '--sway': `${petal.sway}px`,
            '--spin': `${petal.spin}deg`,
          }}
        />
      ))}
    </div>
  )
}
