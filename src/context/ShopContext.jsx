import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  CART_STORAGE_KEY,
  DEFAULT_PRODUCTS,
  DELIVERY_FEE,
  FAVORITES_STORAGE_KEY,
  FREE_DELIVERY_THRESHOLD,
} from '../constants.js'
import { requestJson } from '../utils/api.js'
import { loadCart, loadFavorites, writeStorage } from '../utils/storage.js'
import { useToast } from './ToastContext.jsx'

const ShopContext = createContext(null)

const isValidCatalog = (catalog) => Array.isArray(catalog) && catalog.every((product) =>
  typeof product.id === 'string' && typeof product.name === 'string' &&
  Number.isSafeInteger(product.price) && typeof product.image === 'string')

export function ShopProvider({ children, initialCart, initialFavorites }) {
  const { showToast } = useToast()
  const [products, setProducts] = useState(DEFAULT_PRODUCTS)
  const [catalogLoaded, setCatalogLoaded] = useState(false)
  const [cart, setCart] = useState(() => initialCart?.items ?? loadCart().items)
  const [cartError, setCartError] = useState(initialCart?.error ?? '')
  const [favorites, setFavorites] = useState(() => initialFavorites?.items ?? loadFavorites().items)
  const [cartOpen, setCartOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const skipFirstCartSave = useRef(true)

  // Live catalog from the API; also refreshes prices of saved cart items.
  useEffect(() => {
    let active = true
    requestJson('/api/products', { fallbackError: 'Не удалось загрузить каталог.' })
      .then((catalog) => {
        if (!isValidCatalog(catalog)) throw new Error('Сервер вернул некорректный каталог.')
        if (!active) return
        setProducts(catalog)
        const ids = new Set(catalog.map((product) => product.id))
        setFavorites((current) => current.filter((id) => ids.has(id)))
        setCart((current) => current
          .filter((item) => ids.has(item.id))
          .map((item) => ({ ...item, ...catalog.find((product) => product.id === item.id), quantity: item.quantity })))
      })
      .catch((error) => {
        if (!active) return
        console.error('Could not load the product catalog:', error)
        showToast(error.message, 'error')
      })
      .finally(() => active && setCatalogLoaded(true))
    return () => { active = false }
  }, [showToast])

  useEffect(() => {
    if (skipFirstCartSave.current) {
      skipFirstCartSave.current = false
      return
    }
    if (writeStorage(CART_STORAGE_KEY, JSON.stringify(cart))) setCartError('')
    else {
      const message = 'Корзину сохранить не удалось. Проверьте доступность хранилища браузера.'
      setCartError(message)
      showToast(message, 'error')
    }
  }, [cart, showToast])

  useEffect(() => {
    const url = new URL(window.location.href)
    if (url.searchParams.has('favorites')) {
      url.searchParams.delete('favorites')
      window.history.replaceState(window.history.state, '', url)
    }
    if (!writeStorage(FAVORITES_STORAGE_KEY, JSON.stringify(favorites))) {
      showToast('Не удалось сохранить избранное.', 'error')
    }
  }, [favorites, showToast])

  // Keep favourites in sync between tabs.
  useEffect(() => {
    const sync = (event) => {
      if (event.key !== FAVORITES_STORAGE_KEY) return
      try {
        const ids = event.newValue ? JSON.parse(event.newValue) : []
        if (!Array.isArray(ids)) throw new Error('Saved favourites must be a list.')
        const valid = new Set(products.map((product) => product.id))
        setFavorites([...new Set(ids.filter((id) => valid.has(id)))])
      } catch (error) {
        console.error('Could not sync favourites from another tab.', error)
      }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [products])

  const addToCart = useCallback((product, quantity = 1) => {
    if (product.isAvailable === false) return
    setCart((current) => current.some((item) => item.id === product.id)
      ? current.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item)
      : [...current, { ...product, quantity }])
    showToast('«{name}» добавлен в корзину', 'success', { name: product.name })
  }, [showToast])

  const changeQuantity = useCallback((id, difference) => {
    setCart((current) => current.map((item) =>
      item.id === id ? { ...item, quantity: Math.max(1, Math.min(99, item.quantity + difference)) } : item))
  }, [])

  const removeFromCart = useCallback((id) => {
    setCart((current) => current.filter((item) => item.id !== id))
    showToast('Товар удалён из корзины')
  }, [showToast])

  const clearCart = useCallback(() => setCart([]), [])

  const toggleFavorite = useCallback((id) => {
    setFavorites((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id])
  }, [])

  const clearFavorites = useCallback(() => setFavorites([]), [])

  const addAllFavoritesToCart = useCallback(() => {
    const favoriteProducts = products.filter((product) => favorites.includes(product.id) && product.isAvailable !== false)
    setCart((current) => favoriteProducts.reduce((items, product) => items.some((item) => item.id === product.id)
      ? items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      : [...items, { ...product, quantity: 1 }], current))
    showToast('Избранное добавлено в корзину')
  }, [favorites, products, showToast])

  const value = useMemo(() => {
    const cartCount = cart.reduce((count, item) => count + item.quantity, 0)
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const deliveryFee = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE
    return {
      products, catalogLoaded,
      cart, cartError, cartCount, subtotal, deliveryFee, total: subtotal + deliveryFee,
      addToCart, changeQuantity, removeFromCart, clearCart,
      cartOpen, setCartOpen,
      favorites, toggleFavorite, clearFavorites, addAllFavoritesToCart,
      searchQuery, setSearchQuery,
    }
  }, [products, catalogLoaded, cart, cartError, addToCart, changeQuantity, removeFromCart, clearCart,
    cartOpen, favorites, toggleFavorite, clearFavorites, addAllFavoritesToCart, searchQuery])

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export function useShop() {
  const context = useContext(ShopContext)
  if (!context) throw new Error('useShop must be used inside ShopProvider.')
  return context
}
