import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { formatDate } from '../../utils/format.js'

/** Journal article with an expandable body. */
export default function PostCard({ post, index }) {
  const { t, locale } = usePreferences()
  const [open, setOpen] = useState(index === 0)

  return (
    <article className={`public-post ${open ? 'is-open' : ''}`} data-reveal style={{ '--d': index % 3 }}>
      <span className="public-post-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
      <div>
        <time dateTime={post.createdAt}>{formatDate(post.createdAt, locale)}</time>
        <h2>{t(post.title)}</h2>
        {post.excerpt && <p className="post-excerpt">{t(post.excerpt)}</p>}
        <div className="post-body-wrap"><p className="post-body">{t(post.body)}</p></div>
        <button className="text-link post-toggle" type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          {open ? t('Свернуть') : t('Читать полностью')} <ChevronDown size={15} aria-hidden="true" />
        </button>
      </div>
    </article>
  )
}
