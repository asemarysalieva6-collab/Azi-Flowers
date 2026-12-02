import { MessageCircle, Phone, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { MENU_COLLECTIONS, NAV_LINKS, SHOP_PHONE, SHOP_PHONE_HREF, TELEGRAM_URL } from '../../constants.js'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import useBodyScrollLock from '../../hooks/useBodyScrollLock.js'
import Wordmark from '../ui/Wordmark.jsx'
import ThemeToggle from './ThemeToggle.jsx'

export default function MobileMenu({ open, onClose, toggleRef }) {
  const { t } = usePreferences()
  const menuRef = useRef(null)
  useBodyScrollLock(open)

  useEffect(() => {
    if (!open) return undefined
    menuRef.current?.querySelector('a, button')?.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
        toggleRef.current?.focus({ preventScroll: true })
        return
      }
      if (event.key !== 'Tab') return
      const items = menuRef.current?.querySelectorAll('a[href], button:not([disabled])')
      const first = items?.[0]
      const last = items?.[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
    const onResize = () => {
      if (window.matchMedia('(min-width: 641px)').matches) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', onResize)
    }
  }, [open, onClose, toggleRef])

  return (
    <>
      <button
        className={`mobile-menu-backdrop ${open ? 'is-open' : ''}`}
        type="button"
        aria-label={t('Закрыть меню')}
        aria-hidden={!open}
        tabIndex={open ? 0 : -1}
        onClick={onClose}
      />
      <aside
        ref={menuRef}
        className={`mobile-menu ${open ? 'is-open' : ''}`}
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label={t('Мобильная навигация')}
        aria-hidden={!open}
        inert={!open}
      >
        <div className="mobile-menu-header">
          <Wordmark className="mobile-menu-wordmark" onClick={onClose} />
          <button className="icon-button mobile-menu-close" type="button" aria-label={t('Закрыть меню')} onClick={onClose}>
            <X size={21} aria-hidden="true" />
          </button>
        </div>
        <p className="eyebrow mobile-menu-eyebrow">{t('Цветы, которые говорят за вас.')}</p>
        <nav className="mobile-menu-links" aria-label={t('Навигация')}>
          {MENU_COLLECTIONS.map((item, index) => (
            <Link key={item.label} to={item.to} onClick={onClose} style={{ '--i': index }}>
              <span aria-hidden="true">{item.icon}</span>{t(item.label)}
            </Link>
          ))}
        </nav>
        <nav className="mobile-menu-secondary" aria-label={t('Информация')}>
          {NAV_LINKS.map((link) => (
            <Link key={link.to} to={link.to} onClick={onClose}>{t(link.label)}</Link>
          ))}
          <Link to="/account" onClick={onClose}>{t('Личный кабинет')}</Link>
        </nav>
        <div className="mobile-menu-contact">
          <p className="eyebrow">{t('Мы рядом')}</p>
          <a className="mobile-menu-phone" href={SHOP_PHONE_HREF}><Phone size={17} aria-hidden="true" />{SHOP_PHONE}</a>
          <a className="mobile-menu-message" href={TELEGRAM_URL} target="_blank" rel="noreferrer">
            <MessageCircle size={17} aria-hidden="true" />{t('Написать в Telegram')}
          </a>
        </div>
        <ThemeToggle variant="wide" />
      </aside>
    </>
  )
}
