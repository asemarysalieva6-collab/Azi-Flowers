import { apiAssetUrl } from '../../utils/api.js'
import { useState } from 'react'
import { translate } from '../../i18n.js'
import ConfirmButton from '../ui/ConfirmButton.jsx'
import { PRODUCT_CATEGORIES, som } from './adminLabels.js'

export default function AdminProductItem({ product, active, onEdit, onToggleAvailable, onDelete }) {
  const [toggling, setToggling] = useState(false)
  const available = product.isAvailable !== false
  const filters = [...(product.flowerTypes ?? []), ...(product.occasions ?? []), ...(product.colors ?? []), product.sizeFormat]
    .filter(Boolean).map((value) => translate('ru', value))

  return (
    <article className={`admin-product-entry ${active ? 'is-editing' : ''} ${available ? '' : 'is-unavailable'}`}>
      <img src={apiAssetUrl(product.image)} alt="" loading="lazy" />
      <div className="admin-product-details">
        <h3>{product.name}</h3>
        <p>{product.detail || 'Описание не добавлено.'}</p>
        <div className="post-meta">{PRODUCT_CATEGORIES[product.category] || 'Без категории'} · {som(product.price)}{product.tag ? ` · ${product.tag}` : ''}</div>
        {filters.length > 0
          ? <div className="admin-tag-list">{filters.map((filter) => <span key={filter}>{filter}</span>)}</div>
          : <p className="admin-warning">Фильтры не заданы — букет не найдётся в фильтрах каталога.</p>}
      </div>
      <div className="post-actions">
        <button type="button" onClick={() => onEdit(product)}>Изменить</button>
        <button
          type="button"
          className={available ? '' : 'approve'}
          disabled={toggling}
          onClick={async () => {
            setToggling(true)
            await onToggleAvailable(product)
            setToggling(false)
          }}
        >
          {available ? 'Нет в наличии' : 'Вернуть в наличие'}
        </button>
        <ConfirmButton onConfirm={() => onDelete(product)}>Удалить</ConfirmButton>
      </div>
    </article>
  )
}
