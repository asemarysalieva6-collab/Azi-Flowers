import { X } from 'lucide-react'
import { useAccount } from '../../context/AccountContext.jsx'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import useBodyScrollLock from '../../hooks/useBodyScrollLock.js'
import useEscapeKey from '../../hooks/useEscapeKey.js'
import AuthForms from './AuthForms.jsx'

/** Sign-in / sign-up window, opened when a guest tries to add something to the cart. */
export default function AuthModal() {
  const { t } = usePreferences()
  const { authModal, closeAuthModal, signIn } = useAccount()
  const open = Boolean(authModal)
  useEscapeKey(open, closeAuthModal)
  useBodyScrollLock(open)
  if (!open) return null

  return (
    <div className="auth-modal-overlay" onMouseDown={(event) => event.target === event.currentTarget && closeAuthModal()}>
      <section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
        <button className="icon-button auth-modal-close" type="button" aria-label={t('Закрыть')} onClick={closeAuthModal}>
          <X size={20} aria-hidden="true" />
        </button>
        <header className="auth-modal-header">
          <h2 id="auth-modal-title">{t('Войдите или зарегистрируйтесь')}</h2>
          <p>{t('Чтобы добавлять букеты в корзину и оформлять заказы, нужен аккаунт. Это займёт минуту.')}</p>
        </header>
        <AuthForms key={authModal.mode} onSignedIn={signIn} initialMode={authModal.mode} />
      </section>
    </div>
  )
}
