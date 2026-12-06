import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePreferences } from '../../context/PreferencesContext.jsx'

export default function CategoryCard({ category, index }) {
  const { t } = usePreferences()
  return (
    <Link className={`category-card ${category.large ? 'category-large' : ''}`} to={category.to} data-reveal data-tilt style={{ '--d': index }}>
      <img src={category.image} alt="" loading="lazy" />
      <span className="card-shine" aria-hidden="true" />
      <span className="category-index">0{index + 1}</span>
      <span className="category-info">
        <span><strong>{t(category.title)}</strong><small>{t(category.note)}</small></span>
        <span className="round-arrow"><ArrowUpRight size={17} /></span>
      </span>
    </Link>
  )
}
