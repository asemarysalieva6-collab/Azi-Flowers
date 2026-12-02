import { useOutletContext } from 'react-router-dom'
import OrdersPanel from '../../components/admin/OrdersPanel.jsx'
import PostsPanel from '../../components/admin/PostsPanel.jsx'
import ProductsPanel from '../../components/admin/ProductsPanel.jsx'
import ReservationsPanel from '../../components/admin/ReservationsPanel.jsx'
import ReviewsModerationPanel from '../../components/admin/ReviewsModerationPanel.jsx'
import SubscribersPanel from '../../components/admin/SubscribersPanel.jsx'

// Each admin section reads shared data from AdminLayout's outlet context.

export function AdminProductsPage() {
  const { request, stats, refreshStats } = useOutletContext()
  return <ProductsPanel request={request} items={stats?.products} reload={refreshStats} />
}

export function AdminOrdersPage() {
  const { request, stats, refreshStats } = useOutletContext()
  return <OrdersPanel request={request} items={stats?.orders} reload={refreshStats} />
}

export function AdminReservationsPage() {
  const { request, stats, refreshStats } = useOutletContext()
  return <ReservationsPanel request={request} items={stats?.reservations} reload={refreshStats} />
}

export function AdminPostsPage() {
  const { request, stats, refreshStats } = useOutletContext()
  return <PostsPanel request={request} items={stats?.posts} reload={refreshStats} />
}

export function AdminReviewsPage() {
  const { request, stats, refreshStats } = useOutletContext()
  return <ReviewsModerationPanel request={request} items={stats?.reviews} products={stats?.products} reload={refreshStats} />
}

export function AdminSubscribersPage() {
  const { request, stats, refreshStats } = useOutletContext()
  return <SubscribersPanel request={request} items={stats?.subscribers} reload={refreshStats} />
}
