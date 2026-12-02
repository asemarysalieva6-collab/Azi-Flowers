import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { requestJson } from '../utils/api.js'

const AccountContext = createContext(null)

/** The signed-in shop customer (null when signed out), their orders and the sign-in window. */
export function AccountProvider({ children }) {
  const [customer, setCustomer] = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [authModal, setAuthModal] = useState(null) // null | { mode: 'login' | 'register' }
  const pendingAction = useRef(null)
  const customerRef = useRef(null)
  customerRef.current = customer

  const refresh = useCallback(async () => {
    try {
      const result = await requestJson('/api/account')
      setCustomer(result.customer)
      setOrders(result.orders || [])
    } catch {
      // Offline or server down: treat as signed out, the order request will re-check.
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { refresh() }, [refresh])

  /** Runs `action` right away for a signed-in customer; otherwise opens the sign-in window and runs it after sign-in. */
  const requireAccount = useCallback((action, mode = 'login') => {
    if (customerRef.current) {
      action?.()
      return
    }
    pendingAction.current = action || null
    setAuthModal({ mode })
  }, [])

  const openAuthModal = useCallback((mode = 'login') => {
    pendingAction.current = null
    setAuthModal({ mode })
  }, [])

  const closeAuthModal = useCallback(() => {
    pendingAction.current = null
    setAuthModal(null)
  }, [])

  const signIn = useCallback((nextCustomer) => {
    setCustomer(nextCustomer)
    customerRef.current = nextCustomer
    setAuthModal(null)
    const action = pendingAction.current
    pendingAction.current = null
    action?.()
    refresh()
  }, [refresh])

  const logout = useCallback(async () => {
    await requestJson('/api/account/logout', { method: 'POST', body: {} }).catch(() => {})
    setCustomer(null)
    setOrders([])
  }, [])

  const value = useMemo(
    () => ({
      customer, orders, loading, refresh, signIn, setCustomer, logout,
      authModal, requireAccount, openAuthModal, closeAuthModal,
    }),
    [customer, orders, loading, refresh, signIn, logout, authModal, requireAccount, openAuthModal, closeAuthModal],
  )
  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>
}

export function useAccount() {
  const context = useContext(AccountContext)
  if (!context) throw new Error('useAccount must be used inside AccountProvider.')
  return context
}
