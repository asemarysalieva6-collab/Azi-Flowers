import { useState } from 'react'
import AdminPanel, { listStatus } from './AdminPanel.jsx'
import AdminReviewItem from './AdminReviewItem.jsx'

const FILTERS = [['pending', 'На проверке'], ['published', 'Опубликованные'], ['rejected', 'Отклонённые'], ['all', 'Все']]

export default function ReviewsModerationPanel({ request, items, products, reload }) {
  const [filter, setFilter] = useState('pending')
  const [error, setError] = useState('')
  const reviews = items ?? []
  const productName = (id) => (id === 'service' ? 'Сервис в целом' : products?.find((product) => product.id === id)?.name || id)
  const visible = reviews.filter((review) => filter === 'all' || review.status === filter)

  async function run(action) {
    setError('')
    try {
      await action()
      await reload()
    } catch (actionError) {
      setError(actionError.message || 'Не удалось изменить отзыв.')
    }
  }

  return (
    <AdminPanel
      id="reviews-heading"
      title="Отзывы"
      count={items?.length}
      actions={(
        <div className="admin-filter-tabs" role="group" aria-label="Фильтр отзывов">
          {FILTERS.map(([value, label]) => (
            <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>
              {label} <span>{value === 'all' ? reviews.length : reviews.filter((review) => review.status === value).length}</span>
            </button>
          ))}
        </div>
      )}
      status={error || listStatus(items, visible, { loading: 'Загружаем отзывы…', empty: 'Отзывов пока нет.', noMatch: 'В этой группе отзывов нет.' })}
    >
      <div className="admin-entry-grid">
        {visible.map((review) => (
          <AdminReviewItem
            key={review.id}
            review={review}
            productName={productName(review.productId)}
            onStatusChange={(target, status) => run(() => request(`/api/admin/reviews/${encodeURIComponent(target.id)}`, { method: 'PUT', body: { status } }))}
            onDelete={(target) => run(() => request(`/api/admin/reviews/${encodeURIComponent(target.id)}`, { method: 'DELETE' }))}
          />
        ))}
      </div>
    </AdminPanel>
  )
}
