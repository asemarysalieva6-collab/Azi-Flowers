import { useState } from 'react'
import AdminPanel, { listStatus } from './AdminPanel.jsx'
import AdminSearch from './AdminSearch.jsx'
import OrderItem from './OrderItem.jsx'
import { ORDER_STATUS } from './adminLabels.js'

const FILTERS = [
  ['active', 'В работе', (order) => !['done', 'cancelled'].includes(order.status)],
  ['new', 'Новые', (order) => order.status === 'new'],
  ['done', 'Доставлены', (order) => order.status === 'done'],
  ['cancelled', 'Отменены', (order) => order.status === 'cancelled'],
  ['all', 'Все', () => true],
]

export default function OrdersPanel({ items, request, reload }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('active')
  const needle = query.trim().toLowerCase()
  const matchesFilter = FILTERS.find(([value]) => value === filter)[2]
  const visible = (items ?? []).filter((order) => matchesFilter(order) &&
    (!needle || [order.id, order.name, order.phone, order.address].some((value) => String(value).toLowerCase().includes(needle))))

  async function changeStatus(order, status) {
    await request(`/api/admin/orders/${encodeURIComponent(order.id)}/status`, { method: 'PUT', body: { status } })
    await reload()
  }

  return (
    <AdminPanel
      id="orders-heading"
      title="Заказы"
      count={items?.length}
      actions={(
        <>
          <div className="admin-filter-tabs" role="group" aria-label="Фильтр заказов">
            {FILTERS.map(([value, label, test]) => (
              <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>
                {label} <span>{(items ?? []).filter(test).length}</span>
              </button>
            ))}
          </div>
          <AdminSearch value={query} onChange={setQuery} placeholder="Имя, телефон, адрес или №" />
        </>
      )}
      status={listStatus(items, visible, { loading: 'Загружаем заказы…', empty: 'Заказов пока нет.', noMatch: 'В этой группе заказов нет.' })}
    >
      <p className="admin-hint">
        Путь заказа: {Object.values(ORDER_STATUS).map((entry) => entry.label).join(' → ')}.
        Статус можно менять здесь или кнопками под сообщением в Telegram — они синхронизированы.
      </p>
      <div className="admin-entry-grid">
        {visible.map((order) => <OrderItem key={order.id} order={order} onStatusChange={changeStatus} />)}
      </div>
    </AdminPanel>
  )
}
