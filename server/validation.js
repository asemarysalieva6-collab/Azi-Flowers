/*
 * Request validators. Pure functions (time is injected) so they can be unit-tested.
 * Each returns a cleaned object, or null when the input is invalid.
 */

export const DELIVERY_FEE = 500
export const FREE_DELIVERY_THRESHOLD = 10600
export const DELIVERY_SLOTS = {
  '09-12': { label: '09:00–12:00', end: '12:00' },
  '12-15': { label: '12:00–15:00', end: '15:00' },
  '15-18': { label: '15:00–18:00', end: '18:00' },
  '18-21': { label: '18:00–21:00', end: '21:00' },
  '21-24': { label: '21:00–00:00', end: '24:00' },
}
export const ORDER_STATUSES = ['new', 'confirmed', 'assembling', 'delivering', 'done', 'cancelled']
export const RESERVATION_STATUSES = ['pending', 'confirmed', 'done', 'cancelled']
export const REVIEW_TAGS = new Set(['freshness', 'photo-match', 'delivery-speed'])
export const PRODUCT_CATEGORIES = new Set(['mono', 'mixed', 'roses', 'box'])
export const FLOWER_TYPES = ['Розалар', 'Тюльпандар', 'Пиондор', 'Хризантемалар', 'Лилиялар', 'Гортензиялар', 'Эустомалар', 'Аралаш десте']
export const OCCASIONS = ['Туулган күн', 'Сүйүү күнү', 'Юбилей', 'Үйлөнүү тою', 'Күнүмдүк сюрприз']
export const SIZE_FORMATS = ['Кичинекей десте', 'Орточо десте', 'Чоң десте', 'Кутудагы гүлдөр', 'Корзинадагы гүлдөр']
export const COLORS = ['Кызыл', 'Ак', 'Кызгылт', 'Сары', 'Ар түрдүү']
export const PRODUCT_TAGS = ['', 'Бестселлер', 'Сезонное']
const MAX_DELIVERY_DAYS_AHEAD = 60
const MIN_LEAD_MINUTES = 60

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)
const text = (value, min, max) => typeof value === 'string' && value.trim().length >= min && value.trim().length <= max
const optionalText = (value, max) => value === undefined || (typeof value === 'string' && value.length <= max)
const isSpam = (input) => typeof input.website === 'string' && input.website.trim() !== ''

/**
 * Kyrgyz numbers in any common spelling (0700…, 700…, 996700…, +996 700…) become
 * "+996 700 123 456". Other countries are accepted in international form (+7…, +90…).
 */
export function normalizePhone(value) {
  if (typeof value !== 'string' || !/^[+\d\s().-]{7,30}$/.test(value.trim())) return null
  const digits = value.replace(/\D/g, '')
  let local = null
  if (digits.length === 12 && digits.startsWith('996')) local = digits.slice(3)
  else if (digits.length === 10 && digits.startsWith('0')) local = digits.slice(1)
  else if (digits.length === 9 && !value.trim().startsWith('+')) local = digits
  if (local) {
    // Kyrgyz mobile and Bishkek landline prefixes start with 2, 3, 5, 7, 9.
    if (!/^[23579]\d{8}$/.test(local)) return null
    return `+996 ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`
  }
  if (value.trim().startsWith('+') && !digits.startsWith('996') && digits.length >= 10 && digits.length <= 15) {
    return `+${digits}`
  }
  return null
}

export function normalizeEmail(value) {
  if (typeof value !== 'string') return null
  const email = value.trim().toLowerCase()
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : null
}

/** Current date ("YYYY-MM-DD") and time ("HH:MM") in the shop's timezone. */
export function shopClock(timeZone, date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(date).reduce((result, part) => {
    if (part.type !== 'literal') result[part.type] = part.value
    return result
  }, {})
  return { today: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` }
}

const isRealDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}
const addDays = (isoDate, days) => {
  const date = new Date(`${isoDate}T00:00:00.000Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}
const minutes = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5))

export function validateOrder(input, products, clock) {
  if (!isObject(input)) return null
  if (isSpam(input)) return { spam: true }
  const { name, address, notes, items, deliveryDate, deliverySlot, consent } = input
  const phone = normalizePhone(input.phone)
  if (
    consent !== true || !phone || !text(name, 2, 100) || !text(address, 5, 300) || !optionalText(notes, 500) ||
    !Array.isArray(items) || items.length < 1 || items.length > 20 ||
    !isRealDate(deliveryDate) || !Object.hasOwn(DELIVERY_SLOTS, deliverySlot ?? '')
  ) return null

  if (deliveryDate < clock.today || deliveryDate > addDays(clock.today, MAX_DELIVERY_DAYS_AHEAD)) return null
  if (deliveryDate === clock.today && minutes(DELIVERY_SLOTS[deliverySlot].end) - minutes(clock.time) < MIN_LEAD_MINUTES) return null

  const seen = new Set()
  const orderItems = []
  for (const item of items) {
    if (!isObject(item) || typeof item.id !== 'string' || !Number.isInteger(item.quantity) ||
        item.quantity < 1 || item.quantity > 20 || seen.has(item.id)) return null
    const product = products.find((entry) => entry.id === item.id)
    if (!product || product.isAvailable === false) return null
    seen.add(item.id)
    orderItems.push({ id: product.id, name: product.name, quantity: item.quantity, price: product.price })
  }

  const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  if (!Number.isSafeInteger(subtotal)) return null
  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE
  return {
    name: name.trim(),
    phone,
    address: address.trim(),
    notes: typeof notes === 'string' ? notes.trim() : '',
    items: orderItems,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    deliveryDate,
    deliverySlot,
  }
}

export function validateReservation(input, products, clock) {
  if (!isObject(input)) return null
  if (isSpam(input)) return { spam: true }
  const { name, productId, quantity, date, time, wishes, consent } = input
  const phone = normalizePhone(input.phone)
  if (
    consent !== true || !phone || !text(name, 2, 100) || typeof productId !== 'string' ||
    !Number.isInteger(quantity) || quantity < 1 || quantity > 20 ||
    !isRealDate(date) || typeof time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
    !optionalText(wishes, 1000)
  ) return null

  const product = products.find((entry) => entry.id === productId)
  if (!product || product.isAvailable === false) return { unavailable: true }
  if (date < clock.today || (date === clock.today && time <= clock.time)) return null
  if (date > addDays(clock.today, MAX_DELIVERY_DAYS_AHEAD)) return null

  return {
    name: name.trim(),
    phone,
    productId,
    productName: product.name,
    unitPrice: product.price,
    quantity,
    date,
    time,
    wishes: typeof wishes === 'string' ? wishes.trim() : '',
  }
}

const reviewImagePattern = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/

export function validateReview(input, products) {
  if (!isObject(input)) return null
  if (isSpam(input)) return { spam: true }
  const { productId, rating, name, text: body, tags, photos, consent } = input
  if (
    consent !== true ||
    (productId !== 'service' && !products.some((product) => product.id === productId)) ||
    !Number.isInteger(rating) || rating < 1 || rating > 5 ||
    !text(name, 2, 80) || !text(body, 10, 2000) ||
    !Array.isArray(tags) || tags.length > REVIEW_TAGS.size || tags.some((tag) => !REVIEW_TAGS.has(tag)) ||
    !Array.isArray(photos) || photos.length > 3 ||
    photos.some((photo) => typeof photo !== 'string' || photo.length > 100000 || !reviewImagePattern.test(photo)) ||
    photos.reduce((total, photo) => total + photo.length, 0) > 300000
  ) return null
  return { productId, rating, name: name.trim(), text: body.trim(), tags: [...new Set(tags)], photos }
}

const productImagePattern = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/
const subsetOf = (value, allowed) => Array.isArray(value) && value.length <= allowed.length && value.every((item) => allowed.includes(item))

/** Decodes and checks a JPEG data URL; returns a Buffer or null. */
export function decodeJpeg(image) {
  if (typeof image !== 'string' || image.length > 300000 || !productImagePattern.test(image)) return null
  const base64 = image.slice(image.indexOf(',') + 1)
  const buffer = Buffer.from(base64, 'base64')
  if (buffer.length === 0 || buffer.length > 220000 ||
      buffer.toString('base64').replace(/=+$/, '') !== base64.replace(/=+$/, '') ||
      buffer[0] !== 0xff || buffer[1] !== 0xd8 || buffer[2] !== 0xff) return null
  return buffer
}

/** `requireImage` is true when creating; on update the image is optional. */
export function validateProduct(input, { requireImage }) {
  if (!isObject(input)) return null
  const { name, detail, description, price, category, image, isAvailable } = input
  const flowerTypes = input.flowerTypes ?? []
  const occasions = input.occasions ?? []
  const colors = input.colors ?? []
  const sizeFormat = input.sizeFormat ?? ''
  const tag = input.tag ?? ''
  if (
    !text(name, 2, 100) || typeof detail !== 'string' || detail.trim().length > 500 ||
    !optionalText(description, 2000) ||
    !Number.isSafeInteger(price) || price < 1 || price > 10000000 ||
    !PRODUCT_CATEGORIES.has(category) || typeof isAvailable !== 'boolean' ||
    !subsetOf(flowerTypes, FLOWER_TYPES) || !subsetOf(occasions, OCCASIONS) || !subsetOf(colors, COLORS) ||
    !['', ...SIZE_FORMATS].includes(sizeFormat) || !PRODUCT_TAGS.includes(tag)
  ) return null

  let imageBuffer = null
  if (image !== undefined && image !== null && image !== '') {
    imageBuffer = decodeJpeg(image)
    if (!imageBuffer) return null
  } else if (requireImage) return null

  return {
    name: name.trim(),
    detail: detail.trim(),
    description: typeof description === 'string' ? description.trim() : '',
    price,
    category,
    isAvailable,
    flowerTypes: [...new Set(flowerTypes)],
    occasions: [...new Set(occasions)],
    colors: [...new Set(colors)],
    sizeFormat,
    tag,
    imageBuffer,
  }
}

export function validatePost(input) {
  if (!isObject(input)) return null
  const { title, excerpt, body, published } = input
  if (!text(title, 1, 120) || typeof excerpt !== 'string' || excerpt.trim().length > 300 ||
      !text(body, 1, 20000) || typeof published !== 'boolean') return null
  return { title: title.trim(), excerpt: excerpt.trim(), body: body.trim(), published }
}
