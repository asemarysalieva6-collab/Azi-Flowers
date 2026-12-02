import { UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAccount } from '../../context/AccountContext.jsx'
import { usePreferences } from '../../context/PreferencesContext.jsx'

export default function AccountLink() {
  const { t } = usePreferences()
  const { customer } = useAccount()
  const label = customer ? t('Личный кабинет') : t('Вход и регистрация')
  return (
    <Link className={`favorites-link account-link-icon ${customer ? 'is-signed-in' : ''}`} to="/account" aria-label={label} title={label}>
      <UserRound size={19} strokeWidth={1.7} aria-hidden="true" />
    </Link>
  )
}
