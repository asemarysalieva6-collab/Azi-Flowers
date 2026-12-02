export default function FeatureCard({ icon: Icon, title, text, index }) {
  return (
    <article className="feature-card" data-reveal style={{ '--d': index }}>
      <span className="feature-icon"><Icon size={22} strokeWidth={1.6} aria-hidden="true" /></span>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  )
}
