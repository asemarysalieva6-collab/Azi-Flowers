/** Eyebrow + serif title with an accented second part and optional action. */
export default function SectionHeading({ eyebrow, title, accent, id, as: Tag = 'h2', children }) {
  return (
    <div className="section-heading" data-reveal>
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <Tag id={id}>{title}{accent && <> <em>{accent}</em></>}</Tag>
      </div>
      {children}
    </div>
  )
}
