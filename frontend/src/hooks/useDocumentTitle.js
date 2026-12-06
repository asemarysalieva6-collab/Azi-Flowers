import { useEffect } from 'react'
import { usePreferences } from '../context/PreferencesContext.jsx'

const DEFAULT_DESCRIPTION = 'Авторские букеты и цветы с доставкой по Бишкеку от AZI Flowers. Цветы, которые говорят за вас.'

/** Updates a head tag, creating it on first use (e.g. og:url, canonical). */
function setMeta(selector, attribute, value) {
  let element = document.head.querySelector(selector)
  if (!element) {
    const [, tag, key, name] = /^(\w+)\[(\w+)="([^"]+)"\]$/.exec(selector) ?? []
    if (!tag) return
    element = document.createElement(tag)
    element.setAttribute(key, name)
    document.head.appendChild(element)
  }
  element.setAttribute(attribute, value)
}

/** Sets "<page> — AZI Flowers" plus description / Open Graph tags in the current language. */
export default function useDocumentTitle(pageTitle, { description, image } = {}) {
  const { t } = usePreferences()
  useEffect(() => {
    const title = pageTitle ? `${t(pageTitle)} — AZI Flowers` : t('AZI Flowers — цветы с чувством')
    const text = description ? t(description) : DEFAULT_DESCRIPTION
    document.title = title
    setMeta('meta[name="description"]', 'content', text)
    setMeta('meta[property="og:title"]', 'content', title)
    setMeta('meta[property="og:description"]', 'content', text)
    setMeta('meta[property="og:url"]', 'content', window.location.href)
    setMeta('meta[property="og:image"]', 'content', new URL(image || '/og-image.jpg', window.location.origin).href)
    setMeta('link[rel="canonical"]', 'href', `${window.location.origin}${window.location.pathname}`)
  }, [pageTitle, description, image, t])
}
