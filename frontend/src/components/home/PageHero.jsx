import SplitWords from '../motion/SplitWords.jsx'

/** Compact animated title band for inner pages. */
export default function PageHero({ eyebrow, title, accent, text }) {
  return (
    <header className="page-hero">
      <span className="page-hero-orb" aria-hidden="true" />
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      {title && (
        <h1 className="page-hero-title">
          <SplitWords text={title} />
          {accent && ' '}
          {accent && <em><SplitWords text={accent} offset={title.split(' ').length} /></em>}
        </h1>
      )}
      {text && <p className="page-hero-text">{text}</p>}
    </header>
  )
}
