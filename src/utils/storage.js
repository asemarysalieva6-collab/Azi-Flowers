import {
  CART_STORAGE_KEY,
  DEFAULT_PRODUCTS,
  FAVORITES_STORAGE_KEY,
  LOCALES,
  LOCALE_STORAGE_KEY,
  THEME_STORAGE_KEY,
} from '../constants.js'

const PRODUCT_ID_PATTERN = /^[a-z0-9-]{1,80}$/

export function readStorage(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

/** Returns false when the browser refuses to store the value. */
export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value)
    return true
  } catch (error) {
    console.error(`Could not save ${key}.`, error)
    return false
  }
}

export function getSavedLocale() {
  const saved = readStorage(LOCALE_STORAGE_KEY)
  return LOCALES.includes(saved) ? saved : 'ky'
}

export function getSavedTheme() {
  const saved = readStorage(THEME_STORAGE_KEY)
  return saved === 'light' || saved === 'dark' ? saved : 'light'
}

export function loadFavorites() {
  const knownProducts = new Map(DEFAULT_PRODUCTS.map((product) => [product.name, product.id]))
  const sharedIds = new URLSearchParams(window.location.search).get('favorites')
  const clean = (ids) => [...new Set(ids
    .map((id) => (typeof id === 'string' ? knownProducts.get(id) || id : ''))
    .filter((id) => PRODUCT_ID_PATTERN.test(id)))]

  try {
    const saved = readStorage(FAVORITES_STORAGE_KEY)
    const parsed = saved ? JSON.parse(saved) : []
    if (!Array.isArray(parsed)) throw new Error('Saved favourites must be a list.')
    return { items: clean(sharedIds ? sharedIds.split(',') : parsed), error: '' }
  } catch (error) {
    console.error('Could not read saved favourites.', error)
    return {
      items: sharedIds ? clean(sharedIds.split(',')) : [],
      error: 'Не удалось прочитать избранное. При изменении список сохранится заново.',
    }
  }
}

export function loadCart() {
  try {
    const saved = readStorage(CART_STORAGE_KEY)
    if (!saved) return { items: [], error: '' }
    const parsed = JSON.parse(saved)
    if (!Array.isArray(parsed)) throw new Error('Cart must be a list.')
    return {
      items: parsed
        .filter((item) => item && typeof item.name === 'string' && Number.isFinite(item.price) &&
          Number.isInteger(item.quantity) && item.quantity > 0)
        .map((item) => {
          const known = DEFAULT_PRODUCTS.find((product) => product.id === item.id || product.name === item.name)
          return known ? { ...item, ...known, quantity: item.quantity } : item
        })
        .filter((item) => typeof item.id === 'string'),
      error: '',
    }
  } catch {
    return { items: [], error: 'Сохранённую корзину прочитать не удалось. При изменении корзина сохранится заново.' }
  }
}
