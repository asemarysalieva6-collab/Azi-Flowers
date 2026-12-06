import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { REVIEW_TAGS } from '../../constants.js'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { requestJson } from '../../utils/api.js'
import ConsentCheckbox from '../ui/ConsentCheckbox.jsx'
import ProductSelect from './ProductSelect.jsx'
import ReviewPhotoUploader from './ReviewPhotoUploader.jsx'
import StarRatingPicker from './StarRatingPicker.jsx'

const EMPTY = { productId: '', rating: 0, name: '', text: '', tags: [], photos: [], website: '', consent: false }

export default function ReviewForm({ defaultProductId = '', onSubmitted }) {
  const { t } = usePreferences()
  const [fields, setFields] = useState({ ...EMPTY, productId: defaultProductId })
  const [status, setStatus] = useState({ error: '', success: '', warning: '' })
  const [submitting, setSubmitting] = useState(false)
  const update = (name, value) => setFields((current) => ({ ...current, [name]: value }))
  const toggleTag = (tag) => update('tags', fields.tags.includes(tag) ? fields.tags.filter((value) => value !== tag) : [...fields.tags, tag])

  async function submit(event) {
    event.preventDefault()
    setStatus({ error: '', success: '', warning: '' })
    if (fields.rating < 1 || !fields.name.trim() || fields.text.trim().length < 10) {
      setStatus({ error: t('Укажите оценку, имя и отзыв не короче 10 символов.'), success: '', warning: '' })
      return
    }
    if (!fields.productId) {
      setStatus({ error: t('Выберите букет или оцените сервис в целом.'), success: '', warning: '' })
      return
    }
    if (!fields.consent) {
      setStatus({ error: t('Подтвердите согласие на обработку персональных данных.'), success: '', warning: '' })
      return
    }
    setSubmitting(true)
    try {
      const result = await requestJson('/api/reviews', {
        method: 'POST',
        fallbackError: t('Не удалось отправить отзыв.'),
        body: { ...fields, name: fields.name.trim(), text: fields.text.trim() },
      })
      setStatus({
        error: '',
        success: t('Спасибо! Отзыв отправлен на проверку и уже виден в списке ниже.'),
        warning: result.telegramNotification === 'failed' ? t('Отзыв сохранён, но уведомление команде не отправлено.') : '',
      })
      if (result.review) onSubmitted?.(result.review)
      setFields({ ...EMPTY, productId: defaultProductId })
    } catch (error) {
      setStatus({ error: error.message, success: '', warning: '' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="review-form" onSubmit={submit} noValidate data-reveal>
      <h3>{t('Оставить отзыв')}</h3>
      <div className="review-form-fields">
        <label className="review-field">
          {t('Букет или сервис')}
          <ProductSelect value={fields.productId} onChange={(value) => update('productId', value)} emptyLabel="Выберите букет" required />
        </label>
        <label className="review-field">
          {t('Ваше имя')}
          <input value={fields.name} onChange={(event) => update('name', event.target.value)} maxLength={80} required autoComplete="name" />
        </label>
      </div>
      <StarRatingPicker value={fields.rating} onChange={(value) => update('rating', value)} />
      <fieldset className="review-tag-options">
        <legend>{t('Что было важно?')}</legend>
        {REVIEW_TAGS.map(([value, label]) => (
          <label key={value} className={fields.tags.includes(value) ? 'is-checked' : ''}>
            <input type="checkbox" checked={fields.tags.includes(value)} onChange={() => toggleTag(value)} />{t(label)}
          </label>
        ))}
      </fieldset>
      <label className="review-field">
        {t('Ваш отзыв')}
        <textarea value={fields.text} onChange={(event) => update('text', event.target.value)} minLength={10} maxLength={2000} rows={4} required />
      </label>
      <ReviewPhotoUploader photos={fields.photos} onChange={(photos) => update('photos', photos)} />
      <ConsentCheckbox checked={fields.consent} onChange={(value) => update('consent', value)} />
      <label className="review-honeypot" aria-hidden="true">
        Website
        <input value={fields.website} onChange={(event) => update('website', event.target.value)} tabIndex={-1} autoComplete="off" />
      </label>
      <button className="button button-dark review-submit button-shine" type="submit" disabled={submitting}>
        {submitting ? t('Отправка…') : t('Отправить отзыв')}<ArrowRight size={16} />
      </button>
      {status.error && <p className="review-form-error" role="alert">{status.error}</p>}
      {status.success && <p className="review-form-success" role="status">{status.success}</p>}
      {status.warning && <p className="review-form-warning" role="status">{status.warning}</p>}
    </form>
  )
}
