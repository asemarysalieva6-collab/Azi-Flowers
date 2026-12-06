import { usePreferences } from '../../context/PreferencesContext.jsx'

/** Endless ribbon of words; content is duplicated for a seamless loop. */
export default function Marquee({ items, reverse = false }) {
  const { t } = usePreferences()
  const words = items.map((item) => t(item))
  return (
    <div className={`marquee ${reverse ? 'marquee-reverse' : ''}`} aria-hidden="true">
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <div className="marquee-group" key={copy}>
            {words.map((word) => (
              <span key={`${copy}-${word}`}>{word}<i>✿</i></span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
