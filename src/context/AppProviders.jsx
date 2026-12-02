import { useState } from 'react'
import { loadCart, loadFavorites } from '../utils/storage.js'
import { AccountProvider } from './AccountContext.jsx'
import { PreferencesProvider } from './PreferencesContext.jsx'
import { ShopProvider } from './ShopContext.jsx'
import { ToastProvider } from './ToastContext.jsx'

export default function AppProviders({ children }) {
  // Read persisted state once so storage errors can surface as the first toast.
  const [initial] = useState(() => {
    const cart = loadCart()
    const favorites = loadFavorites()
    const error = cart.error || favorites.error
    return { cart, favorites, toast: error ? { id: 0, message: error, kind: 'error' } : null }
  })

  return (
    <ToastProvider initialToast={initial.toast}>
      <PreferencesProvider>
        <AccountProvider>
          <ShopProvider initialCart={initial.cart} initialFavorites={initial.favorites}>
            {children}
          </ShopProvider>
        </AccountProvider>
      </PreferencesProvider>
    </ToastProvider>
  )
}
