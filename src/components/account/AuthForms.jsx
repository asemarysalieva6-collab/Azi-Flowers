import { useState } from 'react'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { requestJson } from '../../utils/api.js'
import { isValidPhone } from '../../utils/phone.js'
import ConsentCheckbox from '../ui/ConsentCheckbox.jsx'
import PasswordInput from '../ui/PasswordInput.jsx'
import PhoneInput from '../ui/PhoneInput.jsx'

/** Sign in / sign up / forgot-password forms, used on /account and in the sign-in window. */
export default function AuthForms({ onSignedIn, initialMode = 'login' }) {
  const { t } = usePreferences()
  const [mode, setMode] = useState(initialMode === 'register' ? 'register' : 'login')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState({ text: '', kind: '' })
  const [submitting, setSubmitting] = useState(false)

  const switchMode = (next, text = '', kind = '') => {
    setMode(next)
    setMessage({ text, kind })
  }

  async function run(work) {
    setMessage({ text: '', kind: '' })
    setSubmitting(true)
    try {
      await work()
    } catch (error) {
      setMessage({ text: t(error.message), kind: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  function submitLogin(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    run(async () => {
      const result = await requestJson('/api/account/login', {
        method: 'POST', body: { email, password: form.get('password') }, fallbackError: 'Не удалось войти.',
      })
      onSignedIn(result.customer)
    })
  }

  function submitRegister(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (!isValidPhone(form.get('phone'))) {
      setMessage({ text: t('Введите номер в формате +996 700 123 456'), kind: 'error' })
      return
    }
    if (form.get('password') !== form.get('confirm')) {
      setMessage({ text: t('Пароли не совпадают.'), kind: 'error' })
      return
    }
    run(async () => {
      const result = await requestJson('/api/account/register', {
        method: 'POST',
        fallbackError: 'Не удалось зарегистрироваться.',
        body: {
          name: String(form.get('name') || '').trim(),
          phone: String(form.get('phone') || '').trim(),
          email,
          password: form.get('password'),
          consent: form.get('consent') === 'on',
        },
      })
      onSignedIn(result.customer)
    })
  }

  function sendCode(event) {
    event?.preventDefault()
    run(async () => {
      await requestJson('/api/account/forgot-password', {
        method: 'POST', body: { email }, fallbackError: 'Не удалось отправить код.',
      })
      switchMode('reset', t('Код отправлен на {email}. Проверьте почту (и папку «Спам»).', { email }), 'success')
    })
  }

  function submitReset(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (form.get('password') !== form.get('confirm')) {
      setMessage({ text: t('Пароли не совпадают.'), kind: 'error' })
      return
    }
    run(async () => {
      const result = await requestJson('/api/account/reset-password', {
        method: 'POST',
        body: { email, code: form.get('code'), password: form.get('password') },
        fallbackError: 'Не удалось изменить пароль.',
      })
      onSignedIn(result.customer)
    })
  }

  const emailField = (id) => (
    <label className="checkout-field" htmlFor={id}>
      <span>Email</span>
      <input id={id} name="email" type="email" autoComplete="email" maxLength={254} required
        value={email} onChange={(event) => setEmail(event.target.value)} />
    </label>
  )

  return (
    <div className="account-card">
      {(mode === 'login' || mode === 'register') && (
        <div className="account-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'is-active' : ''}
            onClick={() => switchMode('login')}>{t('Вход')}</button>
          <button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'is-active' : ''}
            onClick={() => switchMode('register')}>{t('Регистрация')}</button>
        </div>
      )}

      {mode === 'login' && (
        <form className="account-form" onSubmit={submitLogin}>
          {emailField('account-email')}
          <label className="checkout-field" htmlFor="account-password">
            <span>{t('Пароль')}</span>
            <PasswordInput id="account-password" autoComplete="current-password" minLength={1} />
          </label>
          <button type="button" className="account-link account-link-end" onClick={() => switchMode('forgot')}>{t('Забыли пароль?')}</button>
          <button className="button button-dark account-submit" type="submit" disabled={submitting}>
            {submitting ? t('Входим…') : t('Войти')}
          </button>
        </form>
      )}

      {mode === 'register' && (
        <form className="account-form" onSubmit={submitRegister}>
          <label className="checkout-field">
            <span>{t('Имя и фамилия')}</span>
            <input name="name" type="text" autoComplete="name" minLength={2} maxLength={100} required />
          </label>
          <label className="checkout-field" htmlFor="register-phone">
            <span>{t('Телефон номери')}</span>
            <PhoneInput id="register-phone" />
          </label>
          {emailField('register-email')}
          <label className="checkout-field" htmlFor="register-password">
            <span>{t('Пароль (минимум 8 символов)')}</span>
            <PasswordInput id="register-password" autoComplete="new-password" />
          </label>
          <label className="checkout-field" htmlFor="register-confirm">
            <span>{t('Повторите пароль')}</span>
            <PasswordInput id="register-confirm" name="confirm" autoComplete="new-password" />
          </label>
          <ConsentCheckbox />
          <button className="button button-dark account-submit" type="submit" disabled={submitting}>
            {submitting ? t('Создаём аккаунт…') : t('Зарегистрироваться')}
          </button>
        </form>
      )}

      {mode === 'forgot' && (
        <form className="account-form" onSubmit={sendCode}>
          <h2 className="account-form-title">{t('Забыли пароль?')}</h2>
          <p className="account-hint">{t('Введите email, указанный при регистрации. Мы отправим на него 6-значный код.')}</p>
          {emailField('forgot-email')}
          <button className="button button-dark account-submit" type="submit" disabled={submitting}>
            {submitting ? t('Отправляем…') : t('Отправить код')}
          </button>
          <button type="button" className="account-link" onClick={() => switchMode('login')}>← {t('Назад ко входу')}</button>
        </form>
      )}

      {mode === 'reset' && (
        <form className="account-form" onSubmit={submitReset}>
          <h2 className="account-form-title">{t('Новый пароль')}</h2>
          <label className="checkout-field" htmlFor="reset-code">
            <span>{t('Код из письма')}</span>
            <input id="reset-code" name="code" className="account-code" inputMode="numeric" autoComplete="one-time-code"
              pattern="\d{6}" maxLength={6} placeholder="••••••" required autoFocus />
          </label>
          <label className="checkout-field" htmlFor="reset-password">
            <span>{t('Новый пароль')}</span>
            <PasswordInput id="reset-password" autoComplete="new-password" />
          </label>
          <label className="checkout-field" htmlFor="reset-confirm">
            <span>{t('Повторите пароль')}</span>
            <PasswordInput id="reset-confirm" name="confirm" autoComplete="new-password" />
          </label>
          <button className="button button-dark account-submit" type="submit" disabled={submitting}>
            {submitting ? t('Сохраняем…') : t('Сменить пароль')}
          </button>
          <div className="account-links">
            <button type="button" className="account-link" onClick={() => sendCode()} disabled={submitting}>{t('Отправить код ещё раз')}</button>
            <button type="button" className="account-link" onClick={() => switchMode('login')}>← {t('Назад ко входу')}</button>
          </div>
        </form>
      )}

      <p className={`account-message ${message.kind}`} role="status" aria-live="polite">{message.text}</p>
    </div>
  )
}
