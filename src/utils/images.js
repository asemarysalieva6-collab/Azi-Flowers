const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export const isAcceptedImage = (file) =>
  Boolean(file) && ACCEPTED_TYPES.includes(file.type) && file.size <= 5 * 1024 * 1024

/**
 * Downscales an image file to at most 1200px and encodes it as JPEG,
 * stepping quality down until the data URL fits `maxLength`.
 */
export function compressImage(file, { maxLength, qualities = [0.8] }) {
  return new Promise((resolve, reject) => {
    if (!isAcceptedImage(file)) {
      reject(new Error('Выберите JPG, PNG или WebP размером до 5 МБ.'))
      return
    }
    const image = new Image()
    const objectUrl = URL.createObjectURL(file)
    image.onload = () => {
      URL.revokeObjectURL(objectUrl)
      const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
      const context = canvas.getContext('2d')
      if (!context) {
        reject(new Error('Не удалось обработать изображение.'))
        return
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      let dataUrl = ''
      for (const quality of qualities) {
        dataUrl = canvas.toDataURL('image/jpeg', quality)
        if (dataUrl.length <= maxLength) break
      }
      if (dataUrl.length > maxLength) {
        reject(new Error('Изображение слишком большое. Выберите фото поменьше.'))
        return
      }
      resolve(dataUrl)
    }
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Не удалось прочитать изображение.'))
    }
    image.src = objectUrl
  })
}

export const prepareReviewPhoto = (file) => compressImage(file, { maxLength: 100000, qualities: [0.78, 0.66, 0.54] })
export const prepareProductImage = (file) => compressImage(file, { maxLength: 290000, qualities: [0.8, 0.68, 0.56, 0.44] })
