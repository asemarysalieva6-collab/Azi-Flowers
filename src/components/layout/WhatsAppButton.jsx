import { MessageCircle } from 'lucide-react'
import { WHATSAPP_NUMBER } from '../../constants.js'
import { usePreferences } from '../../context/PreferencesContext.jsx'

/** Floating chat button; hidden until WHATSAPP_NUMBER is set in constants.js. */
export default function WhatsAppButton() {
  const { t } = usePreferences()
  if (!WHATSAPP_NUMBER) return null
  const text = encodeURIComponent(t('Здравствуйте! Хочу заказать букет.'))
  return (
    <a className="whatsapp-button" href={`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`} target="_blank" rel="noreferrer" aria-label={t('Написать в WhatsApp')}>
      <MessageCircle size={24} aria-hidden="true" />
      <span>{t('Написать в WhatsApp')}</span>
    </a>
  )
}
