import 'dotenv/config'
import crypto from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import cookieSession from 'cookie-session'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import helmet from 'helmet'
import { openDatabase } from './server/db.js'
import { createMailer } from './server/mailer.js'
import {
  createTelegram,
  orderKeyboard,
  orderMessage,
  reservationKeyboard,
  reservationMessage,
  reviewMessage,
} from './server/telegram.js'
import {
  ORDER_STATUSES,
  RESERVATION_STATUSES,
  normalizeEmail,
  normalizePhone,
  shopClock,
  validateOrder,
  validatePost,
  validateProduct,
  validateReservation,
  validateReview,
} from './server/validation.js'

const root = path.dirname(fileURLToPath(import.meta.url))
const dataDirectory = path.join(root, 'data')
const productImagesDirectory = path.join(dataDirectory, 'product-images')
const distDirectory = path.join(root, 'dist')
const port = Number(process.env.PORT || 3000)
const adminPassword = process.env.ADMIN_PASSWORD
const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
const adminConfigured = typeof adminPassword === 'string' && adminPassword.length >= 8 &&
  adminEmail.includes('@') &&
  typeof process.env.SESSION_SECRET === 'string' && process.env.SESSION_SECRET.length >= 32
const sessionSecret = adminConfigured ? process.env.SESSION_SECRET : crypto.randomBytes(32).toString('hex')
const bookingTimezone = process.env.BOOKING_TIMEZONE || 'Asia/Bishkek'
const siteUrl = (process.env.SITE_URL || '').replace(/\/+$/, '')

const store = openDatabase(process.env.DATABASE_FILE || path.join(dataDirectory, 'azi.db'), { legacyDataDirectory: dataDirectory })
const telegram = createTelegram({ token: process.env.TELEGRAM_BOT_TOKEN, chatId: process.env.TELEGRAM_CHAT_ID })
const mailer = createMailer({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  user: process.env.SMTP_USER,
  pass: process.env.SMTP_PASS,
  from: process.env.SMTP_FROM,
  brevoApiKey: process.env.BREVO_API_KEY,
})
const app = express()

if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1)
app.disable('x-powered-by')
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'"],
      formAction: ["'self'"],
      baseUri: ["'self'"],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"],
    },
  },
}))
app.use(cookieSession({
  name: 'azi_admin',
  keys: [sessionSecret],
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 8 * 60 * 60 * 1000,
}))
app.use('/api', express.json({ limit: '400kb' }))
app.use('/api/admin', (req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})

// ---------- Helpers ----------
function safeEqual(left, right) {
  const leftHash = crypto.createHash('sha256').update(left).digest()
  const rightHash = crypto.createHash('sha256').update(right).digest()
  return crypto.timingSafeEqual(leftHash, rightHash)
}

// ---------- Admin password (a changed password is stored hashed in the DB and overrides .env) ----------
const sessionVersion = () => store.settings.get('admin_session_version') || '0'

function hashPassword(password) {
  const salt = crypto.randomBytes(16)
  const hash = crypto.scryptSync(password, salt, 64)
  return `scrypt:${salt.toString('hex')}:${hash.toString('hex')}`
}

function verifyPasswordHash(password, stored) {
  const [, saltHex, hashHex] = String(stored).split(':')
  if (!saltHex || !hashHex) return false
  const expected = Buffer.from(hashHex, 'hex')
  const actual = crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), expected.length)
  return crypto.timingSafeEqual(actual, expected)
}

function verifyAdminPassword(password) {
  const stored = store.settings.get('admin_password_hash')
  return stored ? verifyPasswordHash(password, stored) : safeEqual(password, adminPassword)
}

function setAdminPassword(password) {
  store.settings.set('admin_password_hash', hashPassword(password))
  // Logs out every existing admin session.
  store.settings.set('admin_session_version', String(Number(sessionVersion()) + 1))
}

// ---------- 6-digit email codes for password reset (in memory: valid 10 minutes, 5 attempts) ----------
const RESET_CODE_TTL = 10 * 60 * 1000
const resetCodes = new Map()
const hashCode = (code) => crypto.createHmac('sha256', sessionSecret).update(code).digest('hex')

/** Emails a fresh code to `to`; the code is remembered under `key` only once the email went out. */
async function sendResetCode(key, to, intro) {
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0')
  await mailer.send({
    to,
    subject: `Код для сброса пароля AZI Flowers: ${code}`,
    text: `${intro}: ${code}\n\nКод действует 10 минут. Если вы не запрашивали сброс, просто проигнорируйте это письмо.`,
    html: `<p>${intro}:</p>
      <p style="font-size:28px;font-weight:700;letter-spacing:6px">${code}</p>
      <p>Код действует 10 минут. Если вы не запрашивали сброс, просто проигнорируйте это письмо.</p>`,
  })
  for (const [oldKey, entry] of resetCodes) if (Date.now() > entry.expiresAt) resetCodes.delete(oldKey)
  resetCodes.set(key, { codeHash: hashCode(code), expiresAt: Date.now() + RESET_CODE_TTL, attempts: 0 })
}

/** Returns 'ok', 'expired', 'wrong' or 'locked'; a used or locked code is forgotten. */
function checkResetCode(key, code) {
  const entry = resetCodes.get(key)
  if (!entry || Date.now() > entry.expiresAt) {
    resetCodes.delete(key)
    return 'expired'
  }
  if (typeof code !== 'string' || !/^\d{6}$/.test(code.trim()) || !safeEqual(hashCode(code.trim()), entry.codeHash)) {
    entry.attempts += 1
    if (entry.attempts >= 5) {
      resetCodes.delete(key)
      return 'locked'
    }
    return 'wrong'
  }
  resetCodes.delete(key)
  return 'ok'
}

// ---------- Customer accounts: a signed "azi_customer" cookie, separate from the admin session ----------
const CUSTOMER_COOKIE = 'azi_customer'
const CUSTOMER_SESSION_AGE = 30 * 24 * 60 * 60 * 1000
const signCookie = (payload) => crypto.createHmac('sha256', sessionSecret).update(`customer.${payload}`).digest('base64url')

function readCookie(req, name) {
  for (const part of (req.headers.cookie || '').split(';')) {
    const index = part.indexOf('=')
    if (index > 0 && part.slice(0, index).trim() === name) return part.slice(index + 1).trim()
  }
  return null
}

function setCustomerCookie(res, customer) {
  const payload = Buffer.from(JSON.stringify({
    id: customer.id, v: customer.sessionVersion, exp: Date.now() + CUSTOMER_SESSION_AGE,
  })).toString('base64url')
  res.cookie(CUSTOMER_COOKIE, `${payload}.${signCookie(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: CUSTOMER_SESSION_AGE,
    path: '/',
  })
}

const clearCustomerCookie = (res) => res.clearCookie(CUSTOMER_COOKIE, { path: '/' })

function currentCustomer(req) {
  const value = readCookie(req, CUSTOMER_COOKIE)
  if (!value) return null
  const [payload, signature] = value.split('.')
  if (!payload || !signature || !safeEqual(signature, signCookie(payload))) return null
  try {
    const { id, v, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString())
    if (typeof exp !== 'number' || Date.now() > exp) return null
    const customer = store.customers.get(id)
    return customer && customer.sessionVersion === v ? customer : null
  } catch {
    return null
  }
}

const publicCustomer = (customer) => ({ id: customer.id, email: customer.email, name: customer.name, phone: customer.phone })
const publicOrder = (order) => ({
  id: order.id, items: order.items, subtotal: order.subtotal, deliveryFee: order.deliveryFee, total: order.total,
  address: order.address, deliveryDate: order.deliveryDate, deliverySlot: order.deliverySlot,
  status: order.status, createdAt: order.createdAt,
})

function requireAdmin(req, res, next) {
  if (!adminConfigured) {
    return res.status(503).json({ error: 'Админ панелди колдонуу үчүн .env файлына ADMIN_EMAIL, ADMIN_PASSWORD жана SESSION_SECRET коюңуз.' })
  }
  if (req.session?.authenticated !== true || req.session.v !== sessionVersion()) {
    req.session = null
    return res.status(401).json({ error: 'Администратор катары кириңиз.' })
  }
  next()
}

function requireCsrf(req, res, next) {
  const token = req.get('x-csrf-token')
  if (!req.session?.csrfToken || typeof token !== 'string' || !safeEqual(token, req.session.csrfToken)) {
    return res.status(403).json({ error: 'Сессиянын коргоо белгиси туура эмес. Баракты жаңыртып көрүңүз.' })
  }
  next()
}

const limiter = (limit, error) => rateLimit({
  windowMs: 15 * 60 * 1000, limit, standardHeaders: 'draft-8', legacyHeaders: false, message: { error },
})
const loginLimiter = limiter(10, 'Кирүү аракеттери көп болду. 15 мүнөттөн кийин кайра аракет кылыңыз.')
const accountLimiter = limiter(20, 'Слишком много попыток. Попробуйте через 15 минут.')
const resetLimiter =limiter(8, 'Аракеттер көп болду. 15 мүнөттөн кийин кайра аракет кылыңыз.')
const reservationLimiter =limiter(5, 'Сурамдар көп болду. Бир аздан кийин кайра аракет кылыңыз.')
const orderLimiter = limiter(5, 'Слишком много попыток оформить заказ. Попробуйте позже.')
const reviewLimiter = limiter(3, 'Слишком много отзывов. Попробуйте позже.')
const subscribeLimiter = limiter(5, 'Слишком много попыток. Попробуйте позже.')

async function saveProductImage(buffer) {
  const imageName = `${crypto.randomUUID()}.jpg`
  await fs.mkdir(productImagesDirectory, { recursive: true })
  await fs.writeFile(path.join(productImagesDirectory, imageName), buffer, { flag: 'wx' })
  return `/uploads/${imageName}`
}

async function removeUploadedImage(imageUrl) {
  const match = /^\/uploads\/([0-9a-f-]+\.jpg)$/i.exec(imageUrl || '')
  if (match) await fs.rm(path.join(productImagesDirectory, match[1]), { force: true })
}

const productNameFor = (productId) => (productId === 'service'
  ? 'Сервис в целом'
  : store.products.get(productId)?.name || productId)

/** Applies a status from the admin panel or a Telegram button and refreshes the Telegram message. */
async function changeStatus(kind, id, status) {
  if (kind === 'order') {
    if (!ORDER_STATUSES.includes(status)) throw new Error('Неизвестный статус')
    if (!store.orders.get(id)) throw new Error('Заказ не найден')
    const order = store.orders.setStatus(id, status)
    await telegram.updateMessage(order.telegramMessageId, orderMessage(order), orderKeyboard(order))
    return order
  }
  if (kind === 'reservation') {
    if (!RESERVATION_STATUSES.includes(status)) throw new Error('Неизвестный статус')
    if (!store.reservations.get(id)) throw new Error('Бронь не найдена')
    const reservation = store.reservations.setStatus(id, status)
    await telegram.updateMessage(reservation.telegramMessageId, reservationMessage(reservation), reservationKeyboard(reservation))
    return reservation
  }
  throw new Error('Неизвестное действие')
}

// ---------- Public API ----------
app.get('/api/health', (req, res) => res.json({ status: 'ok' }))

app.get('/api/products', (req, res) => {
  res.set('Cache-Control', 'no-store')
  res.json(store.products.all())
})

app.post('/api/orders', orderLimiter, async (req, res) => {
  const customer = currentCustomer(req)
  if (!customer) {
    return res.status(401).json({ error: 'Чтобы оформить заказ, войдите или зарегистрируйтесь.', needsAccount: true })
  }
  const input = validateOrder(req.body, store.products.all(), shopClock(bookingTimezone))
  if (!input) {
    return res.status(400).json({ error: 'Проверьте имя, телефон, адрес, дату доставки, согласие и наличие товаров в заказе.' })
  }
  if (input.spam) return res.status(201).json({ ok: true, accepted: false })

  let order = store.orders.insert({
    id: crypto.randomUUID(), ...input, status: 'new', customerId: customer.id, customerEmail: customer.email,
  })
  const sent = await telegram.notify(orderMessage(order), orderKeyboard(order))
  order = store.orders.setNotification(order.id, sent.status, sent.messageId)
  res.status(201).json({ ok: true, accepted: true, orderId: order.id, notificationStatus: order.notificationStatus })
})

app.post('/api/reservations', reservationLimiter, async (req, res) => {
  const input = validateReservation(req.body, store.products.all(), shopClock(bookingTimezone))
  if (!input) return res.status(400).json({ error: 'Маалыматтарды текшерип, кайра аракет кылыңыз.' })
  if (input.spam) return res.status(201).json({ ok: true, accepted: false })
  if (input.unavailable) return res.status(409).json({ error: 'Бул гүлдесте азыр жеткиликтүү эмес. Башкасын тандаңыз.' })

  let reservation = store.reservations.insert({ id: crypto.randomUUID(), ...input, status: 'pending' })
  const sent = await telegram.notify(reservationMessage(reservation), reservationKeyboard(reservation))
  reservation = store.reservations.setNotification(reservation.id, sent.status, sent.messageId)
  res.status(201).json({ ok: true, accepted: true, reservationId: reservation.id, notificationStatus: reservation.notificationStatus })
})

app.get('/api/reviews', (req, res) => {
  const { productId } = req.query
  if (productId !== undefined && (typeof productId !== 'string' || (productId !== 'service' && !store.products.get(productId)))) {
    return res.status(400).json({ error: 'Указан неизвестный букет.' })
  }
  res.set('Cache-Control', 'no-store')
  res.json(store.reviews.published(productId))
})

app.post('/api/reviews', reviewLimiter, async (req, res) => {
  const input = validateReview(req.body, store.products.all())
  if (!input) return res.status(400).json({ error: 'Проверьте поля отзыва, фотографии и согласие.' })
  if (input.spam) return res.status(201).json({ ok: true, status: 'pending' })
  const review = store.reviews.insert({ id: crypto.randomUUID(), ...input, verifiedBuyer: false, status: 'pending' })
  const sent = await telegram.notify(reviewMessage(review, productNameFor(review.productId)))
  res.status(201).json({ ok: true, status: review.status, telegramNotification: sent.status === 'sent' ? 'sent' : 'failed' })
})

app.get('/api/posts', (req, res) => res.json(store.posts.published()))

app.post('/api/subscribers', subscribeLimiter, (req, res) => {
  const email = normalizeEmail(req.body?.email)
  if (!email || req.body?.consent !== true) return res.status(400).json({ error: 'Проверьте email и согласие.' })
  if (typeof req.body.website === 'string' && req.body.website.trim()) return res.status(201).json({ ok: true })
  const locale = ['ky', 'ru', 'en'].includes(req.body.locale) ? req.body.locale : ''
  const created = store.subscribers.add(email, locale)
  res.status(created ? 201 : 200).json({ ok: true, alreadySubscribed: !created })
})

// ---------- Customer accounts API ----------
const DUMMY_HASH = hashPassword(crypto.randomBytes(16).toString('hex'))
const validNewPassword = (password) => typeof password === 'string' && password.length >= 8 && password.length <= 128

app.get('/api/account', (req, res) => {
  res.set('Cache-Control', 'no-store')
  const customer = currentCustomer(req)
  if (!customer) return res.json({ customer: null })
  res.json({ customer: publicCustomer(customer), orders: store.orders.byCustomer(customer.id).map(publicOrder) })
})

app.post('/api/account/register', accountLimiter, (req, res) => {
  const { name, phone: rawPhone, email: rawEmail, password, consent } = req.body || {}
  const email = normalizeEmail(rawEmail)
  const phone = normalizePhone(rawPhone)
  const cleanName = typeof name === 'string' ? name.trim() : ''
  if (cleanName.length < 2 || cleanName.length > 100) return res.status(400).json({ error: 'Введите имя (от 2 символов).' })
  if (!email) return res.status(400).json({ error: 'Введите корректный email.' })
  if (!phone) return res.status(400).json({ error: 'Введите номер в формате +996 700 123 456' })
  if (!validNewPassword(password)) return res.status(400).json({ error: 'Пароль должен содержать от 8 до 128 символов.' })
  if (consent !== true) return res.status(400).json({ error: 'Подтвердите согласие на обработку персональных данных.' })
  if (store.customers.byEmail(email)) {
    return res.status(409).json({ error: 'Этот email уже зарегистрирован. Войдите или восстановите пароль.' })
  }
  const customer = store.customers.insert({
    id: crypto.randomUUID(), email, name: cleanName, phone, passwordHash: hashPassword(password),
  })
  setCustomerCookie(res, customer)
  res.status(201).json({ customer: publicCustomer(customer) })
})

app.post('/api/account/login', accountLimiter, (req, res) => {
  const { email: rawEmail, password } = req.body || {}
  const email = normalizeEmail(rawEmail)
  const customer = email ? store.customers.byEmail(email) : null
  const passwordOk = typeof password === 'string' && password.length <= 128 &&
    verifyPasswordHash(password, customer ? customer.passwordHash : DUMMY_HASH)
  if (!customer || !passwordOk) return res.status(401).json({ error: 'Неверный email или пароль.' })
  setCustomerCookie(res, customer)
  res.json({ customer: publicCustomer(customer) })
})

app.post('/api/account/logout', (req, res) => {
  clearCustomerCookie(res)
  res.json({ ok: true })
})

app.patch('/api/account', accountLimiter, (req, res) => {
  const customer = currentCustomer(req)
  if (!customer) return res.status(401).json({ error: 'Войдите в аккаунт.' })
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : ''
  const phone = normalizePhone(req.body?.phone)
  if (name.length < 2 || name.length > 100) return res.status(400).json({ error: 'Введите имя (от 2 символов).' })
  if (!phone) return res.status(400).json({ error: 'Введите номер в формате +996 700 123 456' })
  res.json({ customer: publicCustomer(store.customers.updateProfile(customer.id, { name, phone })) })
})

app.post('/api/account/forgot-password', resetLimiter, async (req, res) => {
  if (!mailer.configured) return res.status(503).json({ error: 'Восстановление пароля временно недоступно. Свяжитесь с нами.' })
  const email = normalizeEmail(req.body?.email)
  if (!email) return res.status(400).json({ error: 'Введите корректный email.' })
  const customer = store.customers.byEmail(email)
  if (!customer) return res.status(404).json({ error: 'Аккаунт с таким email не найден.' })
  try {
    await sendResetCode(`customer:${customer.id}`, customer.email, 'Ваш код для сброса пароля AZI Flowers')
  } catch (error) {
    console.error('Customer reset email failed:', error.message)
    return res.status(502).json({ error: 'Не удалось отправить письмо. Попробуйте позже.' })
  }
  res.json({ ok: true })
})

app.post('/api/account/reset-password', resetLimiter, (req, res) => {
  const { email: rawEmail, code, password } = req.body || {}
  const email = normalizeEmail(rawEmail)
  const customer = email ? store.customers.byEmail(email) : null
  if (!customer) return res.status(400).json({ error: 'Аккаунт с таким email не найден.' })
  if (!validNewPassword(password)) return res.status(400).json({ error: 'Пароль должен содержать от 8 до 128 символов.' })
  const check = checkResetCode(`customer:${customer.id}`, code)
  if (check === 'expired') return res.status(400).json({ error: 'Срок действия кода истёк. Запросите новый код.' })
  if (check === 'locked') return res.status(400).json({ error: 'Слишком много попыток. Запросите новый код.' })
  if (check === 'wrong') return res.status(400).json({ error: 'Неверный код.' })
  const updated = store.customers.setPassword(customer.id, hashPassword(password))
  setCustomerCookie(res, updated)
  res.json({ customer: publicCustomer(updated) })
})

// ---------- Admin API ----------
app.post('/api/admin/login', loginLimiter, (req, res) => {
  if (!adminConfigured) return res.status(503).json({ error: 'Админ кирүүсү жөндөлө элек. .env жөндөөлөрүн текшериңиз.' })
  const { email, password } = req.body || {}
  const emailOk = typeof email === 'string' && email.length <= 320 && safeEqual(email.trim().toLowerCase(), adminEmail)
  const passwordOk = typeof password === 'string' && password.length <= 1024 && verifyAdminPassword(password)
  if (!emailOk || !passwordOk) {
    return res.status(401).json({ error: 'Email же сырсөз туура эмес.' })
  }
  req.session = { authenticated: true, v: sessionVersion(), csrfToken: crypto.randomBytes(32).toString('hex') }
  res.json({ ok: true })
})

app.post('/api/admin/forgot-password', resetLimiter, async (req, res) => {
  if (!adminConfigured) return res.status(503).json({ error: 'Админ кирүүсү жөндөлө элек. .env жөндөөлөрүн текшериңиз.' })
  if (!mailer.configured) {
    return res.status(503).json({ error: 'Почта жөндөлө элек: .env файлына SMTP_USER жана SMTP_PASS коюңуз.' })
  }
  const email = req.body?.email
  if (typeof email !== 'string' || email.length > 320 || !email.includes('@')) {
    return res.status(400).json({ error: 'Email туура эмес.' })
  }
  if (!safeEqual(email.trim().toLowerCase(), adminEmail)) {
    return res.status(404).json({ error: 'Бул email катталган эмес.' })
  }
  try {
    await sendResetCode('admin', adminEmail, 'Ваш код для сброса пароля администратора AZI Flowers')
  } catch (error) {
    console.error('Reset email failed:', error.message)
    return res.status(502).json({ error: 'Катты жөнөтүү мүмкүн болгон жок. SMTP жөндөөлөрүн текшериңиз.' })
  }
  res.json({ ok: true })
})

app.post('/api/admin/reset-password', resetLimiter, (req, res) => {
  if (!adminConfigured) return res.status(503).json({ error: 'Админ кирүүсү жөндөлө элек. .env жөндөөлөрүн текшериңиз.' })
  const { email, code, password } = req.body || {}
  if (typeof email !== 'string' || email.length > 320 || !safeEqual(email.trim().toLowerCase(), adminEmail)) {
    return res.status(400).json({ error: 'Email туура эмес.' })
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 1024) {
    return res.status(400).json({ error: 'Жаңы сырсөз кеминде 8 белгиден турушу керек.' })
  }
  const check = checkResetCode('admin', code)
  if (check === 'expired') return res.status(400).json({ error: 'Коддун мөөнөтү бүттү. Жаңы код сураңыз.' })
  if (check === 'locked') return res.status(400).json({ error: 'Аракеттер көп болду. Жаңы код сураңыз.' })
  if (check === 'wrong') return res.status(400).json({ error: 'Код туура эмес.' })
  setAdminPassword(password)
  req.session = null
  res.json({ ok: true })
})

app.get('/api/admin/session', (req, res) => {
  if (!req.session?.authenticated || req.session.v !== sessionVersion()) return res.json({ authenticated: false })
  res.json({ authenticated: true, csrfToken: req.session.csrfToken, telegramConfigured: telegram.configured })
})

app.post('/api/admin/logout', requireAdmin, requireCsrf, (req, res) => {
  req.session = null
  res.json({ ok: true })
})

app.get('/api/admin/products', requireAdmin, (req, res) => res.json(store.products.all()))

app.post('/api/admin/products', requireAdmin, requireCsrf, async (req, res) => {
  const input = validateProduct(req.body, { requireImage: true })
  if (!input) return res.status(400).json({ error: 'Проверьте название, цену, категорию и изображение товара.' })
  if (store.products.nameTaken(input.name)) return res.status(409).json({ error: 'Букет с таким названием уже есть в каталоге.' })
  const { imageBuffer, ...fields } = input
  const image = await saveProductImage(imageBuffer)
  try {
    res.status(201).json(store.products.insert({ id: crypto.randomUUID(), ...fields, image }))
  } catch (error) {
    await removeUploadedImage(image)
    throw error
  }
})

app.put('/api/admin/products/:id', requireAdmin, requireCsrf, async (req, res) => {
  const current = store.products.get(req.params.id)
  if (!current) return res.status(404).json({ error: 'Товар не найден.' })
  const input = validateProduct(req.body, { requireImage: false })
  if (!input) return res.status(400).json({ error: 'Проверьте название, цену, категорию и изображение товара.' })
  if (store.products.nameTaken(input.name, current.id)) return res.status(409).json({ error: 'Букет с таким названием уже есть в каталоге.' })
  const { imageBuffer, ...fields } = input
  const image = imageBuffer ? await saveProductImage(imageBuffer) : current.image
  const updated = store.products.update(current.id, { ...fields, image })
  if (imageBuffer) await removeUploadedImage(current.image)
  res.json(updated)
})

app.delete('/api/admin/products/:id', requireAdmin, requireCsrf, async (req, res) => {
  const removed = store.products.remove(req.params.id)
  if (!removed) return res.status(404).json({ error: 'Товар не найден.' })
  await removeUploadedImage(removed.image)
  res.status(204).end()
})

app.get('/api/admin/orders', requireAdmin, (req, res) => res.json(store.orders.all()))
app.get('/api/admin/reservations', requireAdmin, (req, res) => res.json(store.reservations.all()))

app.put('/api/admin/orders/:id/status', requireAdmin, requireCsrf, async (req, res) => {
  try {
    res.json(await changeStatus('order', req.params.id, req.body?.status))
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

app.put('/api/admin/reservations/:id/status', requireAdmin, requireCsrf, async (req, res) => {
  try {
    res.json(await changeStatus('reservation', req.params.id, req.body?.status))
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

app.get('/api/admin/posts', requireAdmin, (req, res) => res.json(store.posts.all()))

app.post('/api/admin/posts', requireAdmin, requireCsrf, (req, res) => {
  const fields = validatePost(req.body)
  if (!fields) return res.status(400).json({ error: 'Талааларды текшерип, кайра аракет кылыңыз.' })
  res.status(201).json(store.posts.insert({ id: crypto.randomUUID(), ...fields }))
})

app.put('/api/admin/posts/:id', requireAdmin, requireCsrf, (req, res) => {
  const fields = validatePost(req.body)
  if (!fields) return res.status(400).json({ error: 'Талааларды текшерип, кайра аракет кылыңыз.' })
  const updated = store.posts.update(req.params.id, fields)
  if (!updated) return res.status(404).json({ error: 'Пост табылган жок.' })
  res.json(updated)
})

app.delete('/api/admin/posts/:id', requireAdmin, requireCsrf, (req, res) => {
  if (!store.posts.remove(req.params.id)) return res.status(404).json({ error: 'Пост табылган жок.' })
  res.status(204).end()
})

app.get('/api/admin/reviews', requireAdmin, (req, res) => res.json(store.reviews.all()))

app.put('/api/admin/reviews/:id', requireAdmin, requireCsrf, (req, res) => {
  const { status } = req.body ?? {}
  if (!['published', 'rejected'].includes(status)) return res.status(400).json({ error: 'Выберите допустимый статус отзыва.' })
  if (!store.reviews.get(req.params.id)) return res.status(404).json({ error: 'Отзыв не найден.' })
  res.json(store.reviews.setStatus(req.params.id, status))
})

app.delete('/api/admin/reviews/:id', requireAdmin, requireCsrf, (req, res) => {
  if (!store.reviews.remove(req.params.id)) return res.status(404).json({ error: 'Отзыв не найден.' })
  res.status(204).end()
})

app.get('/api/admin/subscribers', requireAdmin, (req, res) => res.json(store.subscribers.all()))

app.delete('/api/admin/subscribers/:email', requireAdmin, requireCsrf, (req, res) => {
  if (!store.subscribers.remove(String(req.params.email).toLowerCase())) return res.status(404).json({ error: 'Подписчик не найден.' })
  res.status(204).end()
})

app.use('/api', (req, res) => res.status(404).json({ error: 'API дареги табылган жок.' }))

// ---------- SEO files ----------
const originOf = (req) => siteUrl || `${req.protocol}://${req.get('host')}`

app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /login\nDisallow: /api/\n\nSitemap: ${originOf(req)}/sitemap.xml\n`)
})

app.get('/sitemap.xml', (req, res) => {
  const origin = originOf(req)
  const pages = ['/', '/catalog', '/booking', '/reviews', '/about', '/journal', '/privacy']
    .map((page) => ({ loc: `${origin}${page}` }))
  const products = store.products.all().map((product) => ({ loc: `${origin}/catalog/${encodeURIComponent(product.id)}` }))
  const urls = [...pages, ...products].map(({ loc }) => `  <url><loc>${loc.replace(/&/g, '&amp;')}</loc></url>`).join('\n')
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
})

// ---------- Static files + SPA ----------
app.use('/uploads', express.static(productImagesDirectory, { fallthrough: false, maxAge: '7d' }))
app.get('/login.html', (req, res) => res.redirect(301, '/login'))
app.get('/admin.html', (req, res) => res.redirect(301, '/admin'))
app.get('/posts', (req, res) => res.redirect(301, '/journal'))
app.use('/assets', express.static(path.join(distDirectory, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }))
app.use(express.static(distDirectory, { index: false, fallthrough: true }))
// Everything else that asks for HTML is a client-side route (React Router).
app.use((req, res, next) => {
  if (req.method === 'GET' && req.accepts('html')) {
    return res.sendFile(path.join(distDirectory, 'index.html'), (error) => {
      if (error) next(error)
    })
  }
  res.status(404).json({ error: 'Барак табылган жок.' })
})

app.use((error, req, res, next) => {
  console.error(error)
  if (res.headersSent) return next(error)
  if (req.path.startsWith('/api/')) return res.status(500).json({ error: 'Сервер катасы. Кайра аракет кылыңыз.' })
  res.status(500).send('Server error')
})

app.listen(port, () => {
  console.log(`AZI Flowers server listening on http://localhost:${port}`)
  if (telegram.configured) {
    telegram.startPolling(changeStatus)
    console.log('Telegram: notifications on, status buttons are being listened to.')
  } else {
    console.log('Telegram: not configured (set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in .env).')
  }
})
