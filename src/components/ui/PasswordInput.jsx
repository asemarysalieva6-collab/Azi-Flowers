import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { usePreferences } from '../../context/PreferencesContext.jsx'

/** Password field with an eye button that shows / hides the typed text. */
export default function PasswordInput({ id, name = 'password', autoComplete = 'current-password', minLength = 8 }) {
  const { t } = usePreferences()
  const [visible, setVisible] = useState(false)
  const label = visible ? t('Скрыть пароль') : t('Показать пароль')
  return (
    <div className="password-field">
      <input id={id} name={name} type={visible ? 'text' : 'password'} autoComplete={autoComplete}
        minLength={minLength} maxLength={128} required />
      <button
        type="button"
        className="password-toggle"
        onClick={() => setVisible((value) => !value)}
        aria-label={label}
        aria-pressed={visible}
        title={label}
      >
        {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
      </button>
    </div>
  )
}
