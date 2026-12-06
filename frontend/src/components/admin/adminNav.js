import { CalendarDays, Flower2, LayoutDashboard, Mail, MessageSquareText, Newspaper, ShoppingBag } from 'lucide-react'

/** Sidebar sections; `badge` picks a counter from admin stats. */
export const ADMIN_NAV = [
  { to: '/admin', end: true, label: 'Обзор', title: 'Обзор магазина', icon: LayoutDashboard },
  { to: '/admin/orders', label: 'Заказы', title: 'Заказы покупателей', icon: ShoppingBag, badge: 'newOrderCount' },
  { to: '/admin/reservations', label: 'Брони', title: 'Брони букетов', icon: CalendarDays, badge: 'upcomingReservationCount' },
  { to: '/admin/products', label: 'Каталог', title: 'Каталог букетов', icon: Flower2 },
  { to: '/admin/reviews', label: 'Отзывы', title: 'Модерация отзывов', icon: MessageSquareText, badge: 'pendingReviewCount' },
  { to: '/admin/posts', label: 'Журнал', title: 'Публикации журнала', icon: Newspaper },
  { to: '/admin/subscribers', label: 'Подписчики', title: 'Подписчики рассылки', icon: Mail },
]

export const adminTitleFor = (pathname) =>
  ADMIN_NAV.find((item) => (item.end ? pathname === item.to || pathname === `${item.to}/` : pathname.startsWith(item.to)))?.title
  ?? 'Панель управления'
