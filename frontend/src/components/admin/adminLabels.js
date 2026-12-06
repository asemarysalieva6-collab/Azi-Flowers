export const PRODUCT_CATEGORIES = {
  mono: 'Монобукет',
  mixed: 'Сборный букет',
  roses: 'Розы',
  box: 'В коробке',
}

export const NOTIFICATION_LABELS = {
  sent: 'уведомление в Telegram отправлено',
  failed: 'ошибка уведомления в Telegram',
  'not-configured': 'Telegram не настроен',
  pending: 'уведомление отправляется',
}

export const notificationLabel = (status) => NOTIFICATION_LABELS[status] || 'статус уведомления неизвестен'

/** Mirrors server/telegram.js so the panel and the Telegram buttons offer the same flow. */
export const ORDER_STATUS = {
  new: { label: 'Новый', tone: 'new', next: [['confirmed', 'Подтвердить'], ['cancelled', 'Отменить']] },
  confirmed: { label: 'Подтверждён', tone: 'progress', next: [['assembling', 'Собирается'], ['cancelled', 'Отменить']] },
  assembling: { label: 'Собирается', tone: 'progress', next: [['delivering', 'Передан курьеру']] },
  delivering: { label: 'В пути', tone: 'progress', next: [['done', 'Доставлен']] },
  done: { label: 'Доставлен', tone: 'done', next: [] },
  cancelled: { label: 'Отменён', tone: 'cancelled', next: [] },
}

export const RESERVATION_STATUS = {
  pending: { label: 'Ожидает', tone: 'new', next: [['confirmed', 'Подтвердить'], ['cancelled', 'Отменить']] },
  confirmed: { label: 'Подтверждена', tone: 'progress', next: [['done', 'Выдана'], ['cancelled', 'Отменить']] },
  done: { label: 'Выдана', tone: 'done', next: [] },
  cancelled: { label: 'Отменена', tone: 'cancelled', next: [] },
}

export const DELIVERY_SLOT_LABELS = {
  '09-12': '09:00–12:00',
  '12-15': '12:00–15:00',
  '15-18': '15:00–18:00',
  '18-21': '18:00–21:00',
  '21-24': '21:00–00:00',
}

export const showDate = (value) => new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium' }).format(new Date(value))

export const som = (value) => `${Number(value).toLocaleString('ru-RU')} сом`
