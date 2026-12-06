import { apiAssetUrl } from '../../utils/api.js'
import { useState } from 'react'
import { COLORS, FLOWER_TYPES, OCCASIONS, SIZE_FORMATS } from '../../constants.js'
import { prepareProductImage } from '../../utils/images.js'
import StatusMessage from '../ui/StatusMessage.jsx'
import ChipGroup from './ChipGroup.jsx'
import { PRODUCT_CATEGORIES } from './adminLabels.js'

const TAGS = [['', 'Без метки'], ['Бестселлер', 'Бестселлер'], ['Сезонное', 'Сезонное']]

/** Creates a bouquet, or edits `product` when one is given (photo optional then). */
export default function ProductForm({ request, product = null, onSaved, onCancel }) {
  const editing = Boolean(product)
  const [preview, setPreview] = useState('')
  const [message, setMessage] = useState({ text: '', kind: '' })
  const [saving, setSaving] = useState(false)

  async function handleImage(event) {
    setMessage({ text: '', kind: '' })
    setPreview('')
    const file = event.target.files?.[0]
    if (!file) return
    try {
      setPreview(await prepareProductImage(file))
    } catch (error) {
      setMessage({ text: error.message, kind: '' })
      event.target.value = ''
    }
  }

  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setSaving(true)
    setMessage({ text: '', kind: '' })
    try {
      const file = form.elements.image.files?.[0]
      const image = preview || (file ? await prepareProductImage(file) : undefined)
      if (!editing && !image) throw new Error('Добавьте фотографию букета.')
      const body = {
        name: String(data.get('name')),
        price: Number(data.get('price')),
        category: String(data.get('category')),
        detail: String(data.get('detail')),
        description: String(data.get('description')),
        isAvailable: data.get('isAvailable') === 'on',
        tag: String(data.get('tag') || ''),
        sizeFormat: String(data.get('sizeFormat') || ''),
        flowerTypes: data.getAll('flowerTypes').map(String),
        occasions: data.getAll('occasions').map(String),
        colors: data.getAll('colors').map(String),
        ...(image ? { image } : {}),
      }
      await request(editing ? `/api/admin/products/${encodeURIComponent(product.id)}` : '/api/admin/products', {
        method: editing ? 'PUT' : 'POST',
        body,
      })
      if (!editing) form.reset()
      setPreview('')
      setMessage({ text: editing ? 'Изменения сохранены.' : 'Букет добавлен в каталог.', kind: 'success' })
      onSaved?.()
    } catch (error) {
      setMessage({ text: error.message || 'Не удалось сохранить букет.', kind: '' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <form className="product-form" onSubmit={submit} key={product?.id || 'new'}>
        <div className="admin-form-row">
          <div>
            <label htmlFor="product-name">Название букета</label>
            <input id="product-name" name="name" maxLength={100} defaultValue={product?.name} required />
          </div>
          <div>
            <label htmlFor="product-price">Цена, сом</label>
            <input id="product-price" name="price" type="number" min="1" max="10000000" step="1" defaultValue={product?.price} required />
          </div>
        </div>
        <div className="admin-form-row">
          <div>
            <label htmlFor="product-category">Категория</label>
            <select id="product-category" name="category" defaultValue={product?.category || 'mono'} required>
              {Object.entries(PRODUCT_CATEGORIES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="product-tag">Метка на карточке</label>
            <select id="product-tag" name="tag" defaultValue={product?.tag || ''}>
              {TAGS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
        </div>
        <label htmlFor="product-detail">Короткое описание (под названием)</label>
        <textarea id="product-detail" name="detail" rows={2} maxLength={500} defaultValue={product?.detail} />
        <label htmlFor="product-description">Подробная информация о букете</label>
        <textarea id="product-description" name="description" rows={4} maxLength={2000} defaultValue={product?.description} required />

        <div className="admin-filters-box">
          <p className="admin-filters-title">Фильтры каталога <small>— по ним покупатели находят букет</small></p>
          <ChipGroup legend="Цветы" name="flowerTypes" options={FLOWER_TYPES} defaultValues={product?.flowerTypes} />
          <ChipGroup legend="Повод" name="occasions" options={OCCASIONS} defaultValues={product?.occasions} />
          <ChipGroup legend="Цвет" name="colors" options={COLORS} defaultValues={product?.colors} />
          <ChipGroup legend="Размер / формат" name="sizeFormat" type="radio" options={['', ...SIZE_FORMATS]} defaultValues={[product?.sizeFormat || '']} />
        </div>

        <label htmlFor="product-image">{editing ? 'Новая фотография (необязательно)' : 'Фотография букета'}</label>
        <div className="admin-image-row">
          {(preview || product?.image) && <img className="product-image-preview" src={preview || apiAssetUrl(product?.image)} alt="Фото букета" />}
          <input id="product-image" name="image" type="file" accept="image/jpeg,image/png,image/webp" required={!editing} onChange={handleImage} />
        </div>
        <p className="post-meta">JPG, PNG или WebP. Изображение будет уменьшено перед загрузкой.</p>
        <label className="checkbox-label">
          <input name="isAvailable" type="checkbox" defaultChecked={product ? product.isAvailable !== false : true} />
          <span>В наличии</span>
        </label>
        <div className="form-actions">
          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? 'Сохраняем…' : editing ? 'Сохранить изменения' : 'Добавить букет'}
          </button>
          {editing && <button className="secondary-button" type="button" onClick={onCancel}>Отменить</button>}
        </div>
      </form>
      <StatusMessage message={message.text} kind={message.kind} />
    </>
  )
}
