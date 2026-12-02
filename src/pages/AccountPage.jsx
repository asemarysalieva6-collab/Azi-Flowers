import { LogOut, Package, UserRound } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import AuthForms from '../components/account/AuthForms.jsx'
import PageHero from '../components/home/PageHero.jsx'
import { useAccount } from '../context/AccountContext.jsx'
import { usePreferences } from '../context/PreferencesContext.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'
import { formatPrice } from '../utils/format.js'

const ORDER_STATUS_LABELS = {
  new: 'Новый',
  confirmed: 'Подтверждён',
  assembling: 'Собирается',
  delivering: 'В пути',
  done: 'Доставлен',
  cancelled: 'Отменён',
}
const SLOT_LABELS = { '09-12': '09:00–12:00', '12-15': '12:00–15:00', '15-18': '15:00–18:00', '18-21': '18:00–21:00', '21-24': '21:00–00:00' }

function AccountDashboard() {
  const { t, locale } = usePreferences()
  const { customer, orders, logout } = useAccount()
  return (
    <div className="account-dashboard">
      <div className="account-card account-profile" data-reveal>
        <span className="account-avatar" aria-hidden="true"><UserRound size={26} /></span>
        <div>
          <h2>{customer.name}</h2>
          <p>{customer.email}</p>
          <p>{customer.phone}</p>
        </div>
        <button type="button" className="account-link account-logout" onClick={logout}>
          <LogOut size={15} aria-hidden="true" />{t('Выйти')}
        </button>
      </div>

      <section className="account-card" aria-labelledby="my-orders" data-reveal>
        <h2 id="my-orders" className="account-form-title">{t('Мои заказы')}</h2>
        {orders.length === 0 ? (
          <div className="account-empty">
            <Package size={28} aria-hidden="true" />
            <p>{t('Заказов пока нет.')}</p>
            <Link className="button button-dark" to="/catalog">{t('Перейти в каталог')}</Link>
          </div>
        ) : (
          <ul className="account-orders">
            {orders.map((order) => (
              <li key={order.id} className={`account-order status-${order.status}`}>
                <div className="account-order-head">
                  <strong>№ {order.id.slice(0, 8)}</strong>
                  <span className="account-order-status">{t(ORDER_STATUS_LABELS[order.status] || order.status)}</span>
                </div>
                <p className="account-order-meta">
                  {new Date(order.createdAt).toLocaleDateString(locale)}
                  {order.deliveryDate && ` · ${t('доставка')} ${order.deliveryDate}, ${SLOT_LABELS[order.deliverySlot] || order.deliverySlot}`}
                </p>
                <ul className="account-order-items">
                  {order.items.map((item) => (
                    <li key={item.id || item.name}><span>{item.name} × {item.quantity}</span><span>{formatPrice(item.price * item.quantity, locale)}</span></li>
                  ))}
                </ul>
                <div className="account-order-total"><span>{t('Итого')}</span><strong>{formatPrice(order.total, locale)}</strong></div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default function AccountPage() {
  const { t } = usePreferences()
  const { customer, loading, signIn } = useAccount()
  const [searchParams] = useSearchParams()
  useDocumentTitle(customer ? 'Личный кабинет' : 'Вход и регистрация')

  return (
    <>
      <PageHero
        eyebrow={t('AZI Flowers')}
        title={customer ? t('Личный') : t('Вход и')}
        accent={customer ? t('кабинет') : t('регистрация')}
        text={customer ? undefined : t('Чтобы оформить заказ, войдите в аккаунт или зарегистрируйтесь.')}
      />
      <section className="account-section section-pad">
        {loading ? <div className="page-loading" aria-busy="true" /> : customer ? <AccountDashboard /> : <AuthForms onSignedIn={signIn} initialMode={searchParams.get('mode') || 'login'} />}
      </section>
    </>
  )
}
