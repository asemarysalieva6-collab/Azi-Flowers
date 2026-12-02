import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { requestJson } from '../../utils/api.js'

/** Saves the address to the server; staff see subscribers in the admin panel. */
export default function NewsletterForm() {
  const { t, locale } = usePreferences()
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [state, setState] = useState({ status: 'idle', message: '' })

  async function submit(event) {
    event.preventDefault()
    setState({ status: 'sending', message: '' })
    try {
      const result = await requestJson('/api/subscribers', {
        method: 'POST',
        body: { email, consent, locale, website: event.currentTarget.elements.website.value },
        fallbackError: 'Не удалось подписаться. Попробуйте позже.',
      })
      setEmail('')
      setState({ status: 'done', message: result.alreadySubscribed ? 'Вы уже подписаны 💐' : 'Спасибо, вы в списке!' })
    } catch (error) {
      setState({ status: 'error', message: error.message })
    }
  }

  return (
    <form className="newsletter" onSubmit={submit}>
      <h3>{t('Письма с цветочным настроением')}</h3>
      <p>{t('Новинки, сезонные букеты и немного красоты в почте.')}</p>
      <label className="sr-only" htmlFor="newsletter-email">{t('Ваш email')}</label>
      <div className="newsletter-field">
        <input id="newsletter-email" type="email" placeholder={t('Ваш email')} value={email} onChange={(event) => setEmail(event.target.value)} required />
        <button type="submit" aria-label={t('Подписаться')} disabled={state.status === 'sending'}><ArrowRight size={18} /></button>
      </div>
      <label className="newsletter-consent">
        <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} required />
        <span>{t('Согласен(на) получать письма.')} <Link to="/privacy">{t('Политика конфиденциальности')}</Link></span>
      </label>
      <input name="website" className="order-honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {state.message && (
        <span className={state.status === 'error' ? 'subscribe-error' : 'subscribe-success'} role="status">{t(state.message)}</span>
      )}
    </form>
  )
}
