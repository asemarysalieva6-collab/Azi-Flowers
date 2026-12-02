import { ArrowRight, CalendarDays, Flower2, Mail, MessageSquareText, ShoppingBag, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import AdminPanel from '../../components/admin/AdminPanel.jsx'
import AdminReviewItem from '../../components/admin/AdminReviewItem.jsx'
import OrderItem from '../../components/admin/OrderItem.jsx'
import ReservationItem from '../../components/admin/ReservationItem.jsx'
import StatCard from '../../components/admin/StatCard.jsx'
import { som } from '../../components/admin/adminLabels.js'

const greeting = () => {
  const hour = new Date().getHours()
  return hour < 5 ? 'Доброй ночи' : hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер'
}

function MoreLink({ to, children }) {
  return <Link className="admin-more" to={to}>{children} <ArrowRight size={14} /></Link>
}

export default function AdminDashboardPage() {
  const { stats, request, refreshStats } = useOutletContext()
  const [moderationError, setModerationError] = useState('')
  if (!stats) return <p className="form-message">Загружаем данные магазина…</p>

  async function moderate(action) {
    setModerationError('')
    try {
      await action()
      await refreshStats()
    } catch (error) {
      setModerationError(error.message || 'Не удалось изменить отзыв.')
    }
  }

  const upcoming = stats.reservations
    .filter((item) => item.status !== 'cancelled' && new Date(`${item.date}T${item.time}`).getTime() >= Date.now())
    .sort((left, right) => `${left.date}T${left.time}`.localeCompare(`${right.date}T${right.time}`))
  const pendingReviews = stats.reviews.filter((review) => review.status === 'pending')
  const productName = (id) => (id === 'service' ? 'Сервис в целом' : stats.products.find((product) => product.id === id)?.name || id)

  return (
    <>
      <section className="admin-hero">
        <div>
          <p className="eyebrow">{greeting()} ✿</p>
          <h2>Сегодня {stats.todayOrderCount ? <em>{stats.todayOrderCount} нов. заказ(а)</em> : 'новых заказов пока нет'}</h2>
          <p>На проверке отзывов: {stats.pendingReviewCount} · Предстоящих броней: {stats.upcomingReservationCount}</p>
        </div>
        <div className="admin-hero-actions">
          <Link className="primary-button" to="/admin/products">Добавить букет</Link>
          <Link className="secondary-button" to="/admin/posts">Написать в журнал</Link>
        </div>
      </section>

      <div className="admin-stats">
        <StatCard index={0} icon={Wallet} label="Сумма заказов" value={som(stats.revenue)} hint={`${stats.orderCount} заказ(ов) всего`} to="/admin/orders" tone="gold" />
        <StatCard index={1} icon={ShoppingBag} label="Новые заказы" value={stats.newOrderCount} hint={`в работе: ${stats.activeOrderCount} · сегодня: ${stats.todayOrderCount}`} to="/admin/orders" />
        <StatCard index={2} icon={CalendarDays} label="Предстоящие брони" value={stats.upcomingReservationCount} hint={`всего: ${stats.reservationCount}`} to="/admin/reservations" tone="green" />
        <StatCard index={3} icon={Flower2} label="Букетов в каталоге" value={stats.productCount} hint={stats.unavailableCount ? `нет в наличии: ${stats.unavailableCount}` : 'все в наличии'} to="/admin/products" tone="violet" />
        <StatCard index={4} icon={MessageSquareText} label="Отзывы на проверке" value={stats.pendingReviewCount} hint={`всего отзывов: ${stats.reviews.length}`} to="/admin/reviews" />
        <StatCard index={5} icon={Mail} label="Подписчики" value={stats.subscriberCount} hint={`публикаций в журнале: ${stats.publishedPostCount}`} to="/admin/subscribers" tone="green" />
      </div>

      <div className="admin-dashboard-grid">
        <AdminPanel id="recent-orders" title="Последние заказы" actions={<MoreLink to="/admin/orders">Все заказы</MoreLink>} status={stats.orders.length ? '' : 'Заказов пока нет.'}>
          <div className="admin-entry-list">{stats.orders.slice(0, 4).map((order) => <OrderItem key={order.id} order={order} compact />)}</div>
        </AdminPanel>
        <AdminPanel id="upcoming-reservations" title="Ближайшие брони" actions={<MoreLink to="/admin/reservations">Все брони</MoreLink>} status={upcoming.length ? '' : 'Предстоящих броней нет.'}>
          <div className="admin-entry-list">{upcoming.slice(0, 4).map((item) => <ReservationItem key={item.id} reservation={item} compact />)}</div>
        </AdminPanel>
        <AdminPanel id="pending-reviews" className="admin-span-2" title="Ждут модерации" actions={<MoreLink to="/admin/reviews">Все отзывы</MoreLink>} status={moderationError || (pendingReviews.length ? '' : 'Все отзывы проверены 🎉')}>
          <div className="admin-entry-grid">
            {pendingReviews.slice(0, 4).map((review) => (
              <AdminReviewItem
                key={review.id}
                review={review}
                productName={productName(review.productId)}
                onStatusChange={(target, status) => moderate(() =>
                  request(`/api/admin/reviews/${encodeURIComponent(target.id)}`, { method: 'PUT', body: { status } }))}
                onDelete={(target) => moderate(() =>
                  request(`/api/admin/reviews/${encodeURIComponent(target.id)}`, { method: 'DELETE' }))}
              />
            ))}
          </div>
        </AdminPanel>
      </div>
    </>
  )
}
