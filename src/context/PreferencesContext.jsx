import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { LOCALE_STORAGE_KEY, THEME_STORAGE_KEY } from '../constants.js'
import { translate } from '../i18n.js'
import { getSavedLocale, getSavedTheme, writeStorage } from '../utils/storage.js'
import { useToast } from './ToastContext.jsx'

const PreferencesContext = createContext(null)

export function PreferencesProvider({ children }) {
  const { showToast } = useToast()
  const [locale, setLocale] = useState(getSavedLocale)
  const [theme, setTheme] = useState(getSavedTheme)

  const t = useCallback((source, values) => translate(locale, source, values), [locale])

  useEffect(() => {
    document.documentElement.lang = locale
    if (!writeStorage(LOCALE_STORAGE_KEY, locale)) showToast('Тил жөндөөсүн сактоо мүмкүн болгон жок.', 'error')
  }, [locale, showToast])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#21191e' : '#fff8f5')
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next = current === 'dark' ? 'light' : 'dark'
      if (!writeStorage(THEME_STORAGE_KEY, next)) showToast('Не удалось сохранить настройку темы.', 'error')
      return next
    })
  }, [showToast])

  const value = useMemo(() => ({ locale, setLocale, theme, toggleTheme, t }), [locale, theme, toggleTheme, t])
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences() {
  const context = useContext(PreferencesContext)
  if (!context) throw new Error('usePreferences must be used inside PreferencesProvider.')
  return context
}
