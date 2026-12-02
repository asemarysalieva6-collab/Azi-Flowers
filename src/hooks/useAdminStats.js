import { useCallback, useEffect, useState } from 'react'

const ENDPOINTS = {
  products: '/api/admin/products',
  orders: '/api/admin/orders',
  reservations: '/api/admin/reservations',
  posts: '/api/admin/posts',
  reviews: '/api/admin/reviews',
  subscribers: '/api/admin/subscribers',
}
const isUpcoming = (item) => item.status !== 'cancelled' && new Date(`${item.date}T${item.time}`).getTime() >= Date.now()

const startOfToday = () => {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  return date.getTime()
}

/** Loads every admin collection once for the dashboard and nav badges. */
export default function useAdminStats(request, enabled) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    if (!enabled) return
    try {
      const entries = await Promise.all(Object.entries(ENDPOINTS).map(async ([key, path]) => [key, await request(path)]))
      setData(Object.fromEntries(entries))
      setError('')
    } catch (loadError) {
      setError(loadError.message || 'Не удалось загрузить статистику.')
    }
  }, [request, enabled])

  useEffect(() => { refresh() }, [refresh])

  const today = startOfToday()
  const stats = data && {
    ...data,
    productCount: data.products.length,
    unavailableCount: data.products.filter((product) => product.isAvailable === false).length,
    orderCount: data.orders.length,
    newOrderCount: data.orders.filter((order) => order.status === 'new').length,
    todayOrderCount: data.orders.filter((order) => new Date(order.createdAt).getTime() >= today).length,
    activeOrderCount: data.orders.filter((order) => !['done', 'cancelled'].includes(order.status)).length,
    // Cancelled orders don't count towards revenue.
    revenue: data.orders.filter((order) => order.status !== 'cancelled').reduce((sum, order) => sum + (Number(order.total) || 0), 0),
    reservationCount: data.reservations.length,
    upcomingReservationCount: data.reservations.filter(isUpcoming).length,
    subscriberCount: data.subscribers.length,
    pendingReviewCount: data.reviews.filter((review) => review.status === 'pending').length,
    publishedPostCount: data.posts.filter((post) => post.published).length,
    draftPostCount: data.posts.filter((post) => !post.published).length,
  }

  return { stats, error, refresh }
}
