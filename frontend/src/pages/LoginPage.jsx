import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PasswordInput from '../components/ui/PasswordInput.jsx'
import StatusMessage from '../components/ui/StatusMessage.jsx'
import { requestJson, setAdminToken } from '../utils/api.js'

const TITLES = {
  login: ['Вход', 'администратора', 'Войдите, чтобы управлять каталогом товаров, отзывами и публикациями.'],
  forgot: ['Забыли', 'пароль?', 'Введите email, указанный при регистрации. Мы отправим на него 6-значный код.'],
  reset: ['Новый', 'пароль', 'Введите код из письма и придумайте новый пароль.'],
}

export default function LoginPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [messageKind, setMessageKind] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    document.title = 'Вход администратора — AZI Flowers'
    requestJson('/api/admin/session')
      .then((session) => session.authenticated && navigate('/admin', { replace: true }))
      .catch(() => {})
  }, [navigate])

  function switchMode(next, text = '', kind = '') {
    setMode(next)
    setMessage(text)
    setMessageKind(kind)
  }

  async function run(work) {
    setMessage('')
    setMessageKind('')
    setSubmitting(true)
    try {
      await work()
    } catch (error) {
      setMessage(error.message)
      setMessageKind('error')
    } finally {
      setSubmitting(false)
    }
  }

  function submitLogin(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    run(async () => {
      const session = await requestJson('/api/admin/login', {
        method: 'POST',
        body: { email: form.get('email'), password: form.get('password') },
        fallbackError: 'Не удалось войти.',
      })
      setAdminToken(session.adminToken)
      navigate('/admin', { replace: true })
    })
  }

  function sendCode(event) {
    event?.preventDefault()
    run(async () => {
      await requestJson('/api/admin/forgot-password', {
        method: 'POST',
        body: { email },
        fallbackError: 'Не удалось отправить код.',
      })
      switchMode('reset', `Код отправлен на ${email}. Проверьте почту (и папку «Спам»).`, 'success')
    })
  }

  function submitReset(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (form.get('password') !== form.get('confirm')) {
      setMessage('Пароли не совпадают.')
      setMessageKind('error')
      return
    }
    run(async () => {
      await requestJson('/api/admin/reset-password', {
        method: 'POST',
        body: { email, code: form.get('code'), password: form.get('password') },
        fallbackError: 'Не удалось изменить пароль.',
      })
      switchMode('login', 'Пароль изменён. Войдите с новым паролем.', 'success')
    })
  }

  const [title, accent, intro] = TITLES[mode]

  return (
    <div className="admin-shell">
      <main className="auth-card">
        <Link className="back-link" to="/">← AZI Flowers</Link>
        <p className="eyebrow">Панель управления</p>
        <h1>{title} <em>{accent}</em></h1>
        <p className="page-intro">{intro}</p>

        {mode === 'login' && (
          <form id="login-form" onSubmit={submitLogin}>
            <label htmlFor="email">Gmail администратора</label>
            <input id="email" name="email" type="email" autoComplete="username" required
              value={email} onChange={(event) => setEmail(event.target.value)} />
            <label htmlFor="password">Пароль администратора</label>
            <PasswordInput id="password" name="password" autoComplete="current-password" />
            <button type="button" className="auth-link" onClick={() => switchMode('forgot')}>Забыли пароль?</button>
            <button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'Входим…' : 'Войти'}</button>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={sendCode}>
            <label htmlFor="reset-email">Email при регистрации</label>
            <input id="reset-email" name="email" type="email" autoComplete="username" required autoFocus
              value={email} onChange={(event) => setEmail(event.target.value)} />
            <button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'Отправляем…' : 'Отправить код'}</button>
            <button type="button" className="auth-link" onClick={() => switchMode('login')}>← Назад ко входу</button>
          </form>
        )}

        {mode === 'reset' && (
          <form onSubmit={submitReset}>
            <label htmlFor="code">Код из письма</label>
            <input id="code" name="code" className="code-input" inputMode="numeric" autoComplete="one-time-code"
              pattern="\d{6}" maxLength={6} placeholder="••••••" required autoFocus title="6 цифр" />
            <label htmlFor="new-password">Новый пароль</label>
            <PasswordInput id="new-password" name="password" autoComplete="new-password" />
            <label htmlFor="confirm-password">Повторите пароль</label>
            <PasswordInput id="confirm-password" name="confirm" autoComplete="new-password" />
            <button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'Сохраняем…' : 'Сменить пароль'}</button>
            <div className="auth-links">
              <button type="button" className="auth-link" onClick={() => sendCode()} disabled={submitting}>Отправить код ещё раз</button>
              <button type="button" className="auth-link" onClick={() => switchMode('login')}>← Назад ко входу</button>
            </div>
          </form>
        )}

        <StatusMessage message={message} kind={messageKind} />
      </main>
    </div>
  )
}
