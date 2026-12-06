import { X } from 'lucide-react'
import { useState } from 'react'
import { useAccount } from '../../context/AccountContext.jsx'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { useShop } from '../../context/ShopContext.jsx'
import useBodyScrollLock from '../../hooks/useBodyScrollLock.js'
import useEscapeKey from '../../hooks/useEscapeKey.js'
import { requestJson } from '../../utils/api.js'
import { isValidPhone } from '../../utils/phone.js'
import CartEmpty from './CartEmpty.jsx'
import CartItem from './CartItem.jsx'
import CartSummary from './CartSummary.jsx'
import CheckoutForm from './CheckoutForm.jsx'
import OrderConfirmation from './OrderConfirmation.jsx'

export default function CartDrawer() {
  const { t } = usePreferences()
  const { cart, cartCount, cartError, cartOpen, setCartOpen, clearCart } = useShop()
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [orderError, setOrderError] = useState('')
  const [confirmation, setConfirmation] = useState(null)
  const { customer, setCustomer, refresh: refreshAccount, requireAccount, openAuthModal, authModal } = useAccount()
  const close = () => {
    setCartOpen(false)
    setConfirmation(null)
  }

  function startCheckout() {
    setOrderError('')
    requireAccount(() => setCheckoutOpen(true))
  }

  // Escape closes the sign-in window first, not the cart behind it.
  useEscapeKey(cartOpen && !authModal, close)
  useBodyScrollLock(cartOpen)
  if (!cartOpen) return null

  async function submitOrder(event) {
    event.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setOrderError('')
    const form = new FormData(event.currentTarget)
    const fallbackError = t('Не удалось отправить заказ. Попробуйте ещё раз.')
    if (!isValidPhone(form.get('phone'))) {
      setOrderError(t('Введите номер в формате +996 700 123 456'))
      setSubmitting(false)
      return
    }
    try {
      const result = await requestJson('/api/orders', {
        method: 'POST',
        fallbackError,
        body: {
          name: String(form.get('name') || '').trim(),
          phone: String(form.get('phone') || '').trim(),
          address: String(form.get('address') || '').trim(),
          notes: String(form.get('notes') || '').trim(),
          deliveryDate: String(form.get('deliveryDate') || ''),
          deliverySlot: String(form.get('deliverySlot') || ''),
          consent: form.get('consent') === 'on',
          website: String(form.get('website') || ''),
          items: cart.map((item) => ({ id: item.id, quantity: item.quantity })),
        },
      })
      if (!result.accepted) throw new Error(fallbackError)
      setConfirmation({ id: result.orderId, notificationStatus: result.notificationStatus })
      clearCart()
      refreshAccount()
      setCheckoutOpen(false)
    } catch (error) {
      if (error?.status === 401) {
        // Session expired: ask to sign in again (the cart stays saved).
        setCustomer(null)
        setCheckoutOpen(false)
        openAuthModal('login')
        return
      }
      setOrderError(error instanceof Error ? error.message : fallbackError)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="cart-overlay" onMouseDown={(event) => event.target === event.currentTarget && close()}>
      <section className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <header className="cart-header">
          <div>
            <p className="eyebrow">{t('Ваш выбор')}</p>
            <h2 id="cart-title">{t('Корзина')} <span>({cartCount})</span></h2>
          </div>
          <button className="icon-button cart-close" type="button" aria-label={t('Закрыть корзину')} onClick={close}>
            <X size={21} />
          </button>
        </header>

        {cartError && <p className="cart-storage-error" role="status">{t(cartError)}</p>}

        {confirmation ? (
          <OrderConfirmation order={confirmation} onContinue={close} />
        ) : cart.length === 0 ? (
          <CartEmpty onClose={close} />
        ) : (
          <>
            <div className="cart-items">
              {cart.map((item, index) => <CartItem key={item.id} item={item} index={index} />)}
              {checkoutOpen && customer && <CheckoutForm onSubmit={submitOrder} error={orderError} customer={customer} />}
            </div>
            <CartSummary
              checkoutOpen={checkoutOpen && Boolean(customer)}
              submitting={submitting}
              onCheckout={startCheckout}
              onBack={() => { setCheckoutOpen(false); setOrderError('') }}
            />
          </>
        )}
      </section>
    </div>
  )
}
