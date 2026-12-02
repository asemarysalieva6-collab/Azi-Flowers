import { useState } from 'react'
import AdminPanel, { listStatus } from './AdminPanel.jsx'
import ReservationItem from './ReservationItem.jsx'

const isUpcoming = (item) => new Date(`${item.date}T${item.time}`).getTime() >= Date.now()
const FILTERS = [
  ['upcoming', 'Предстоящие', (item) => isUpcoming(item) && item.status !== 'cancelled'],
  ['past', 'Прошедшие', (item) => !isUpcoming(item)],
  ['cancelled', 'Отменённые', (item) => item.status === 'cancelled'],
  ['all', 'Все', () => true],
]

export default function ReservationsPanel({ items, request, reload }) {
  const [filter, setFilter] = useState('upcoming')
  const test = FILTERS.find(([value]) => value === filter)[2]
  const visible = (items ?? [])
    .filter(test)
    .sort((left, right) => `${left.date}T${left.time}`.localeCompare(`${right.date}T${right.time}`) * (filter === 'upcoming' ? 1 : -1))

  async function changeStatus(item, status) {
    await request(`/api/admin/reservations/${encodeURIComponent(item.id)}/status`, { method: 'PUT', body: { status } })
    await reload()
  }

  return (
    <AdminPanel
      id="reservations-heading"
      title="Брони"
      count={items?.length}
      actions={(
        <div className="admin-filter-tabs" role="group" aria-label="Фильтр броней">
          {FILTERS.map(([value, label, filterTest]) => (
            <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>
              {label} <span>{(items ?? []).filter(filterTest).length}</span>
            </button>
          ))}
        </div>
      )}
      status={listStatus(items, visible, { loading: 'Загружаем брони…', empty: 'Броней пока нет.', noMatch: 'В этой группе броней нет.' })}
    >
      <div className="admin-entry-grid">
        {visible.map((item) => <ReservationItem key={item.id} reservation={item} onStatusChange={changeStatus} />)}
      </div>
    </AdminPanel>
  )
}
