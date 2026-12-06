import { X } from 'lucide-react'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import useBodyScrollLock from '../../hooks/useBodyScrollLock.js'
import useEscapeKey from '../../hooks/useEscapeKey.js'

export default function Lightbox({ src, alt, onClose }) {
  const { t } = usePreferences()
  useEscapeKey(Boolean(src), onClose)
  useBodyScrollLock(Boolean(src))
  if (!src) return null

  return (
    <div className="review-lightbox" role="presentation" onClick={onClose}>
      <button type="button" className="review-lightbox-close" onClick={onClose} aria-label={t('Закрыть фото')}><X size={24} /></button>
      <img src={src} alt={alt} onClick={(event) => event.stopPropagation()} />
    </div>
  )
}
