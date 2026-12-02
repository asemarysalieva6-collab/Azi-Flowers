import { Instagram, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { INSTAGRAM_URL, SHOP_EMAIL, SHOP_PHONE, SHOP_PHONE_HREF, TELEGRAM_URL } from '../../constants.js'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import Wordmark from '../ui/Wordmark.jsx'
import NewsletterForm from './NewsletterForm.jsx'

export default function Footer() {
  const { t } = usePreferences()
  return (
    <footer className="site-footer" id="contact">
      <div className="footer-glow" aria-hidden="true" />
      <div className="footer-main" data-reveal>
        <div className="footer-brand">
          <Wordmark className="footer-wordmark" />
          <p>{t('Цветы, которые говорят за вас.')}</p>
          <div className="footer-socials">
            <a className="social-link" href={INSTAGRAM_URL} target="_blank" rel="noreferrer" aria-label={t('AZI Flowers в Instagram')}><Instagram size={18} /></a>
            <a className="social-link" href={TELEGRAM_URL} target="_blank" rel="noreferrer" aria-label={t('Написать в Telegram')}><MessageCircle size={18} /></a>
          </div>
        </div>
        <div className="footer-links">
          <div>
            <h3>{t('Покупателям')}</h3>
            <Link to="/catalog">{t('Все букеты')}</Link>
            <Link to="/booking">{t('Бронирование')}</Link>
            <Link to="/reviews">{t('Отзывы')}</Link>
            <Link to="/journal">{t('Журнал')}</Link>
          </div>
          <div>
            <h3>{t('Мы рядом')}</h3>
            <a href={SHOP_PHONE_HREF}>{SHOP_PHONE}</a>
            <a href={`mailto:${SHOP_EMAIL}`}>{SHOP_EMAIL}</a>
            <span>{t('Бишкек, ежедневно 9:00–00:00')}</span>
            <Link to="/privacy">{t('Политика конфиденциальности')}</Link>
          </div>
        </div>
        <NewsletterForm />
      </div>
      <div className="footer-giant" aria-hidden="true">azi flowers</div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} AZI Flowers</span>
        <span>{t('Сделано с любовью к цветам')}</span>
        <button type="button" className="footer-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>{t('Наверх ↑')}</button>
      </div>
    </footer>
  )
}
