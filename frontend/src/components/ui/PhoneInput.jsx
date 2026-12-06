import { useState } from 'react'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { formatPhoneInput, isValidPhone } from '../../utils/phone.js'

/** Masked phone field; shows a hint once the user leaves an invalid number. */
export default function PhoneInput({ id, name = 'phone', defaultValue = '', className = '' }) {
  const { t } = usePreferences()
  const [value, setValue] = useState(defaultValue)
  const [touched, setTouched] = useState(false)
  const invalid = touched && value !== '' && !isValidPhone(value)

  return (
    <>
      <input
        id={id}
        name={name}
        className={`${className} ${invalid ? 'is-invalid' : ''}`}
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        placeholder="+996 700 123 456"
        value={value}
        onChange={(event) => setValue(formatPhoneInput(event.target.value))}
        onFocus={() => { if (!value) setValue('+996 ') }}
        onBlur={() => {
          setTouched(true)
          if (value.trim() === '+996' || value.trim() === '+') setValue('')
        }}
        aria-invalid={invalid}
        aria-describedby={invalid ? `${id}-hint` : undefined}
        required
      />
      {invalid && <span className="field-hint" id={`${id}-hint`}>{t('Введите номер в формате +996 700 123 456')}</span>}
    </>
  )
}
