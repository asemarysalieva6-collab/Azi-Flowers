import { Pencil, Plus, X } from 'lucide-react'
import { useRef, useState } from 'react'
import AdminPanel, { listStatus } from './AdminPanel.jsx'
import AdminProductItem from './AdminProductItem.jsx'
import AdminSearch from './AdminSearch.jsx'
import ProductForm from './ProductForm.jsx'

export default function ProductsPanel({ request, items, reload }) {
  const [query, setQuery] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')
  const formRef = useRef(null)
  const needle = query.trim().toLowerCase()
  const visible = (items ?? []).filter((product) => !needle || `${product.name} ${product.detail}`.toLowerCase().includes(needle))

  function startEdit(product) {
    setEditing(product)
    setFormOpen(true)
    window.requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  function closeForm() {
    setEditing(null)
    setFormOpen(false)
  }

  async function run(action, fallback) {
    setError('')
    try {
      await action()
      await reload()
    } catch (actionError) {
      setError(actionError.message || fallback)
    }
  }

  const toggleAvailable = (product) => run(() => request(`/api/admin/products/${encodeURIComponent(product.id)}`, {
    method: 'PUT',
    body: {
      name: product.name,
      price: product.price,
      category: product.category || 'mono',
      detail: product.detail || '',
      description: product.description || '',
      tag: product.tag || '',
      sizeFormat: product.sizeFormat || '',
      flowerTypes: product.flowerTypes ?? [],
      occasions: product.occasions ?? [],
      colors: product.colors ?? [],
      isAvailable: product.isAvailable === false,
    },
  }), 'Не удалось изменить наличие.')

  const remove = (product) => run(async () => {
    await request(`/api/admin/products/${encodeURIComponent(product.id)}`, { method: 'DELETE' })
    if (editing?.id === product.id) closeForm()
  }, 'Не удалось удалить букет.')

  return (
    <>
      <section ref={formRef} className={`posts-card admin-collapsible ${formOpen ? 'is-open' : ''}`}>
        <button
          className="admin-collapsible-toggle"
          type="button"
          aria-expanded={formOpen}
          onClick={() => (formOpen ? closeForm() : setFormOpen(true))}
        >
          <span className="admin-collapsible-icon">{formOpen ? <X size={18} /> : editing ? <Pencil size={18} /> : <Plus size={18} />}</span>
          <span>
            <strong>{editing ? `Изменить «${editing.name}»` : formOpen ? 'Новый букет' : 'Добавить букет'}</strong>
            <small>Фото, цена, категория, описание и фильтры каталога</small>
          </span>
        </button>
        <div className="admin-collapsible-body">
          <div>
            {formOpen && (
              <ProductForm
                key={editing?.id || 'new'}
                request={request}
                product={editing}
                onSaved={() => {
                  reload()
                  if (editing) closeForm()
                }}
                onCancel={closeForm}
              />
            )}
          </div>
        </div>
      </section>

      <AdminPanel
        id="products-heading"
        title="Все букеты"
        count={items?.length}
        actions={<AdminSearch value={query} onChange={setQuery} placeholder="Поиск по названию" />}
        status={error || listStatus(items, visible, { loading: 'Загружаем каталог…', empty: 'В каталоге пока нет букетов.' })}
      >
        <div className="admin-product-list">
          {visible.map((product) => (
            <AdminProductItem
              key={product.id}
              product={product}
              active={editing?.id === product.id}
              onEdit={startEdit}
              onToggleAvailable={toggleAvailable}
              onDelete={remove}
            />
          ))}
        </div>
      </AdminPanel>
    </>
  )
}
