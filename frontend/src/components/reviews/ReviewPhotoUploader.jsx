import { ImagePlus } from 'lucide-react'
import { useRef, useState } from 'react'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { isAcceptedImage, prepareReviewPhoto } from '../../utils/images.js'

const MAX_PHOTOS = 3

export default function ReviewPhotoUploader({ photos, onChange }) {
  const { t } = usePreferences()
  const inputRef = useRef(null)
  const [error, setError] = useState('')

  async function handleSelection(event) {
    const files = [...event.target.files]
    event.target.value = ''
    setError('')
    if (files.length + photos.length > MAX_PHOTOS) {
      setError(t('Можно добавить не более трёх фотографий.'))
      return
    }
    try {
      if (files.some((file) => !isAcceptedImage(file))) throw new Error(t('Выберите JPG, PNG или WebP размером до 5 МБ.'))
      onChange([...photos, ...await Promise.all(files.map(prepareReviewPhoto))])
    } catch (selectionError) {
      setError(t(selectionError.message))
    }
  }

  return (
    <div className="review-upload">
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleSelection} hidden />
      <button type="button" className="favorites-action" onClick={() => inputRef.current?.click()} disabled={photos.length >= MAX_PHOTOS}>
        <ImagePlus size={16} />{t('Добавить фото')} ({photos.length}/{MAX_PHOTOS})
      </button>
      {error && <p className="review-form-error" role="alert">{error}</p>}
      {photos.length > 0 && (
        <div className="review-photo-previews">
          {photos.map((photo, index) => (
            <button
              type="button"
              key={`${index}-${photo.slice(-24)}`}
              onClick={() => onChange(photos.filter((_, photoIndex) => photoIndex !== index))}
              aria-label={t('Удалить фото {index}', { index: index + 1 })}
            >
              <img src={photo} alt="" /><span aria-hidden="true">×</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
