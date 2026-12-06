import { LOCALES } from '../../constants.js'
import { usePreferences } from '../../context/PreferencesContext.jsx'

export default function LanguageSwitcher() {
  const { locale, setLocale, t } = usePreferences()
  return (
    <div className="language-switcher" role="group" aria-label={t('Тилди тандоо')}>
      {LOCALES.map((language) => (
        <button type="button" key={language} lang={language} aria-pressed={locale === language} onClick={() => setLocale(language)}>
          {language === 'ky' ? 'KG' : language.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
