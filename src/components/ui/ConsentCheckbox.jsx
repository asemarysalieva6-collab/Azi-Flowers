import { Link } from 'react-router-dom'
import { usePreferences } from '../../context/PreferencesContext.jsx'

/** Required personal-data consent with a link to the privacy policy. */
export default function ConsentCheckbox({ name = 'consent', checked, onChange }) {
  const { t } = usePreferences()
  const controlled = checked !== undefined
  return (
    <label className="consent-checkbox">
      <input
        type="checkbox"
        name={name}
        required
        {...(controlled ? { checked, onChange: (event) => onChange(event.target.checked) } : {})}
      />
      <span>
        {t('Я согласен(на) на обработку персональных данных согласно')}{' '}
        <Link to="/privacy" target="_blank" rel="noreferrer">{t('политике конфиденциальности')}</Link>
      </span>
    </label>
  )
}
