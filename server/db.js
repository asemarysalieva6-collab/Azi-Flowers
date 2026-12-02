import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

/*
 * SQLite storage (built into Node ≥ 22.13). Arrays are stored as JSON text.
 * On first start each empty table is filled from the old data/*.json file.
 * Repository functions return the same object shapes the API always used.
 */

const SCHEMA = `
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    detail TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    price INTEGER NOT NULL,
    image TEXT NOT NULL,
    tag TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT '',
    is_available INTEGER NOT NULL DEFAULT 1,
    flower_types TEXT NOT NULL DEFAULT '[]',
    occasions TEXT NOT NULL DEFAULT '[]',
    size_format TEXT NOT NULL DEFAULT '',
    colors TEXT NOT NULL DEFAULT '[]',
    position INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  -- SQLite's lower() is ASCII-only, so name uniqueness is checked in JS (nameTaken).
  DROP INDEX IF EXISTS products_name;

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    items TEXT NOT NULL,
    subtotal INTEGER NOT NULL,
    delivery_fee INTEGER NOT NULL,
    total INTEGER NOT NULL,
    delivery_date TEXT NOT NULL DEFAULT '',
    delivery_slot TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'new',
    notification_status TEXT NOT NULL DEFAULT 'pending',
    telegram_message_id INTEGER,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS orders_created ON orders (created_at);

  CREATE TABLE IF NOT EXISTS reservations (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    product_id TEXT NOT NULL,
    product_name TEXT NOT NULL,
    unit_price INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    wishes TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending',
    notification_status TEXT NOT NULL DEFAULT 'pending',
    telegram_message_id INTEGER,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL,
    rating INTEGER NOT NULL,
    name TEXT NOT NULL,
    text TEXT NOT NULL,
    tags TEXT NOT NULL DEFAULT '[]',
    photos TEXT NOT NULL DEFAULT '[]',
    verified_buyer INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS posts (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL DEFAULT '',
    body TEXT NOT NULL,
    published INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS subscribers (
    email TEXT PRIMARY KEY,
    locale TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    session_version INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`

const json = (value, fallback = []) => {
  try {
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}
const now = () => new Date().toISOString()

// ---------- Row mappers (snake_case rows → API objects) ----------
const toProduct = (row) => row && ({
  id: row.id,
  name: row.name,
  detail: row.detail,
  description: row.description,
  price: row.price,
  image: row.image,
  tag: row.tag,
  category: row.category,
  isAvailable: row.is_available === 1,
  flowerTypes: json(row.flower_types),
  occasions: json(row.occasions),
  sizeFormat: row.size_format,
  colors: json(row.colors),
})

const toOrder = (row) => row && ({
  id: row.id,
  name: row.name,
  phone: row.phone,
  address: row.address,
  notes: row.notes,
  items: json(row.items),
  subtotal: row.subtotal,
  deliveryFee: row.delivery_fee,
  total: row.total,
  deliveryDate: row.delivery_date,
  deliverySlot: row.delivery_slot,
  status: row.status,
  notificationStatus: row.notification_status,
  telegramMessageId: row.telegram_message_id,
  customerId: row.customer_id ?? null,
  customerEmail: row.customer_email ?? '',
  createdAt: row.created_at,
  updatedAt: row.updated_at,
})

const toCustomer = (row) => row && ({
  id: row.id,
  email: row.email,
  name: row.name,
  phone: row.phone,
  passwordHash: row.password_hash,
  sessionVersion: row.session_version,
  createdAt: row.created_at,
})

const toReservation = (row) => row && ({
  id: row.id,
  name: row.name,
  phone: row.phone,
  productId: row.product_id,
  productName: row.product_name,
  unitPrice: row.unit_price,
  quantity: row.quantity,
  date: row.date,
  time: row.time,
  wishes: row.wishes,
  status: row.status,
  notificationStatus: row.notification_status,
  telegramMessageId: row.telegram_message_id,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
})

const toReview = (row) => row && ({
  id: row.id,
  productId: row.product_id,
  rating: row.rating,
  name: row.name,
  text: row.text,
  tags: json(row.tags),
  photos: json(row.photos),
  verifiedBuyer: row.verified_buyer === 1,
  status: row.status,
  createdAt: row.created_at,
})

const toPost = (row) => row && ({
  id: row.id,
  title: row.title,
  excerpt: row.excerpt,
  body: row.body,
  published: row.published === 1,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
})

export function openDatabase(file, { legacyDataDirectory } = {}) {
  if (file !== ':memory:') mkdirSync(path.dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec(SCHEMA)
  // Columns added after the first release.
  const orderColumns = db.prepare('PRAGMA table_info(orders)').all().map((column) => column.name)
  if (!orderColumns.includes('customer_id')) db.exec('ALTER TABLE orders ADD COLUMN customer_id TEXT')
  if (!orderColumns.includes('customer_email')) db.exec("ALTER TABLE orders ADD COLUMN customer_email TEXT NOT NULL DEFAULT ''")
  db.exec('CREATE INDEX IF NOT EXISTS orders_customer ON orders (customer_id)')

  const transaction = (work) => {
    db.exec('BEGIN IMMEDIATE')
    try {
      const result = work()
      db.exec('COMMIT')
      return result
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }

  // ---------- Products ----------
  const products = {
    all: () => db.prepare('SELECT * FROM products ORDER BY position, created_at').all().map(toProduct),
    get: (id) => toProduct(db.prepare('SELECT * FROM products WHERE id = ?').get(id)),
    nameTaken: (name, exceptId = '') => {
      const wanted = name.trim().toLocaleLowerCase('ru')
      return db.prepare('SELECT id, name FROM products').all()
        .some((row) => row.id !== exceptId && row.name.trim().toLocaleLowerCase('ru') === wanted)
    },
    insert(product) {
      const stamp = now()
      const position = db.prepare('SELECT coalesce(max(position), 0) + 1 AS next FROM products').get().next
      db.prepare(`INSERT INTO products (id, name, detail, description, price, image, tag, category, is_available,
        flower_types, occasions, size_format, colors, position, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
        product.id, product.name, product.detail ?? '', product.description ?? '', product.price, product.image,
        product.tag ?? '', product.category ?? '', product.isAvailable === false ? 0 : 1,
        JSON.stringify(product.flowerTypes ?? []), JSON.stringify(product.occasions ?? []),
        product.sizeFormat ?? '', JSON.stringify(product.colors ?? []), product.position ?? position, stamp, stamp,
      )
      return products.get(product.id)
    },
    update(id, fields) {
      const current = products.get(id)
      if (!current) return null
      const next = { ...current, ...fields }
      db.prepare(`UPDATE products SET name = ?, detail = ?, description = ?, price = ?, image = ?, tag = ?, category = ?,
        is_available = ?, flower_types = ?, occasions = ?, size_format = ?, colors = ?, updated_at = ? WHERE id = ?`).run(
        next.name, next.detail, next.description, next.price, next.image, next.tag, next.category,
        next.isAvailable ? 1 : 0, JSON.stringify(next.flowerTypes), JSON.stringify(next.occasions),
        next.sizeFormat, JSON.stringify(next.colors), now(), id,
      )
      return products.get(id)
    },
    remove(id) {
      const product = products.get(id)
      if (product) db.prepare('DELETE FROM products WHERE id = ?').run(id)
      return product
    },
  }

  // ---------- Orders ----------
  const orders = {
    all: () => db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all().map(toOrder),
    get: (id) => toOrder(db.prepare('SELECT * FROM orders WHERE id = ?').get(id)),
    insert(order) {
      const stamp = order.createdAt ?? now()
      db.prepare(`INSERT INTO orders (id, name, phone, address, notes, items, subtotal, delivery_fee, total,
        delivery_date, delivery_slot, status, notification_status, telegram_message_id, customer_id, customer_email,
        created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
        order.id, order.name, order.phone, order.address, order.notes ?? '', JSON.stringify(order.items),
        order.subtotal, order.deliveryFee, order.total, order.deliveryDate ?? '', order.deliverySlot ?? '',
        order.status ?? 'new', order.notificationStatus ?? 'pending', order.telegramMessageId ?? null,
        order.customerId ?? null, order.customerEmail ?? '', stamp, order.updatedAt ?? stamp,
      )
      return orders.get(order.id)
    },
    byCustomer: (customerId) => db.prepare('SELECT * FROM orders WHERE customer_id = ? ORDER BY created_at DESC')
      .all(customerId).map(toOrder),
    setStatus(id, status) {
      db.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').run(status, now(), id)
      return orders.get(id)
    },
    setNotification(id, notificationStatus, telegramMessageId = null) {
      db.prepare('UPDATE orders SET notification_status = ?, telegram_message_id = coalesce(?, telegram_message_id), updated_at = ? WHERE id = ?')
        .run(notificationStatus, telegramMessageId, now(), id)
      return orders.get(id)
    },
  }

  // ---------- Reservations ----------
  const reservations = {
    all: () => db.prepare('SELECT * FROM reservations ORDER BY created_at DESC').all().map(toReservation),
    get: (id) => toReservation(db.prepare('SELECT * FROM reservations WHERE id = ?').get(id)),
    insert(item) {
      const stamp = item.createdAt ?? now()
      db.prepare(`INSERT INTO reservations (id, name, phone, product_id, product_name, unit_price, quantity, date, time,
        wishes, status, notification_status, telegram_message_id, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
        item.id, item.name, item.phone, item.productId, item.productName, item.unitPrice, item.quantity,
        item.date, item.time, item.wishes ?? '', item.status ?? 'pending', item.notificationStatus ?? 'pending',
        item.telegramMessageId ?? null, stamp, item.updatedAt ?? stamp,
      )
      return reservations.get(item.id)
    },
    setStatus(id, status) {
      db.prepare('UPDATE reservations SET status = ?, updated_at = ? WHERE id = ?').run(status, now(), id)
      return reservations.get(id)
    },
    setNotification(id, notificationStatus, telegramMessageId = null) {
      db.prepare('UPDATE reservations SET notification_status = ?, telegram_message_id = coalesce(?, telegram_message_id), updated_at = ? WHERE id = ?')
        .run(notificationStatus, telegramMessageId, now(), id)
      return reservations.get(id)
    },
  }

  // ---------- Reviews ----------
  const reviews = {
    all: () => db.prepare('SELECT * FROM reviews ORDER BY created_at DESC').all().map(toReview),
    published: (productId) => (productId
      ? db.prepare("SELECT * FROM reviews WHERE status = 'published' AND product_id = ? ORDER BY created_at DESC").all(productId)
      : db.prepare("SELECT * FROM reviews WHERE status = 'published' ORDER BY created_at DESC").all()).map(toReview),
    get: (id) => toReview(db.prepare('SELECT * FROM reviews WHERE id = ?').get(id)),
    insert(review) {
      db.prepare(`INSERT INTO reviews (id, product_id, rating, name, text, tags, photos, verified_buyer, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
        review.id, review.productId, review.rating, review.name, review.text, JSON.stringify(review.tags ?? []),
        JSON.stringify(review.photos ?? []), review.verifiedBuyer ? 1 : 0, review.status ?? 'pending', review.createdAt ?? now(),
      )
      return reviews.get(review.id)
    },
    setStatus(id, status) {
      db.prepare('UPDATE reviews SET status = ? WHERE id = ?').run(status, id)
      return reviews.get(id)
    },
    remove: (id) => db.prepare('DELETE FROM reviews WHERE id = ?').run(id).changes > 0,
  }

  // ---------- Posts ----------
  const posts = {
    all: () => db.prepare('SELECT * FROM posts ORDER BY created_at DESC').all().map(toPost),
    published: () => db.prepare('SELECT * FROM posts WHERE published = 1 ORDER BY created_at DESC').all().map(toPost),
    get: (id) => toPost(db.prepare('SELECT * FROM posts WHERE id = ?').get(id)),
    insert(post) {
      const stamp = post.createdAt ?? now()
      db.prepare('INSERT INTO posts (id, title, excerpt, body, published, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(post.id, post.title, post.excerpt ?? '', post.body, post.published ? 1 : 0, stamp, post.updatedAt ?? stamp)
      return posts.get(post.id)
    },
    update(id, fields) {
      const result = db.prepare('UPDATE posts SET title = ?, excerpt = ?, body = ?, published = ?, updated_at = ? WHERE id = ?')
        .run(fields.title, fields.excerpt, fields.body, fields.published ? 1 : 0, now(), id)
      return result.changes ? posts.get(id) : null
    },
    remove: (id) => db.prepare('DELETE FROM posts WHERE id = ?').run(id).changes > 0,
  }

  // ---------- Newsletter ----------
  const subscribers = {
    all: () => db.prepare('SELECT email, locale, created_at AS createdAt FROM subscribers ORDER BY created_at DESC').all()
      .map((row) => ({ ...row })),
    add: (email, locale) =>
      db.prepare('INSERT INTO subscribers (email, locale, created_at) VALUES (?, ?, ?) ON CONFLICT(email) DO NOTHING')
        .run(email, locale, now()).changes > 0,
    remove: (email) => db.prepare('DELETE FROM subscribers WHERE email = ?').run(email).changes > 0,
  }

  // ---------- Settings (key/value) ----------
  const settings = {
    get: (key) => db.prepare('SELECT value FROM settings WHERE key = ?').get(key)?.value ?? null,
    set: (key, value) => {
      db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
        .run(key, String(value))
    },
  }

  // ---------- Customer accounts ----------
  const customers = {
    get: (id) => toCustomer(db.prepare('SELECT * FROM customers WHERE id = ?').get(id)),
    byEmail: (email) => toCustomer(db.prepare('SELECT * FROM customers WHERE email = ?').get(email)),
    insert(customer) {
      const stamp = now()
      db.prepare(`INSERT INTO customers (id, email, name, phone, password_hash, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)`).run(customer.id, customer.email, customer.name, customer.phone, customer.passwordHash, stamp, stamp)
      return customers.get(customer.id)
    },
    updateProfile(id, { name, phone }) {
      db.prepare('UPDATE customers SET name = ?, phone = ?, updated_at = ? WHERE id = ?').run(name, phone, now(), id)
      return customers.get(id)
    },
    /** Sets a new password and logs out every existing session of this customer. */
    setPassword(id, passwordHash) {
      db.prepare('UPDATE customers SET password_hash = ?, session_version = session_version + 1, updated_at = ? WHERE id = ?')
        .run(passwordHash, now(), id)
      return customers.get(id)
    },
  }

  const repositories = { db, transaction, products, orders, reservations, reviews, posts, subscribers, settings, customers }
  if (legacyDataDirectory) importLegacyJson(repositories, legacyDataDirectory)
  return repositories
}

/** One-time import of the old JSON files into empty tables. */
function importLegacyJson(repos, directory) {
  const sources = [
    ['products', 'products.json', (item, index) => repos.products.insert({ ...item, position: index + 1 })],
    ['orders', 'orders.json', (item) => repos.orders.insert(item)],
    ['reservations', 'reservations.json', (item) => repos.reservations.insert(item)],
    ['reviews', 'reviews.json', (item) => repos.reviews.insert(item)],
    ['posts', 'posts.json', (item) => repos.posts.insert(item)],
  ]
  for (const [table, fileName, insert] of sources) {
    const file = path.join(directory, fileName)
    if (!existsSync(file)) continue
    if (repos.db.prepare(`SELECT count(*) AS count FROM ${table}`).get().count > 0) continue
    const items = json(readFileSync(file, 'utf8'), null)
    if (!Array.isArray(items) || items.length === 0) continue
    repos.transaction(() => items.forEach(insert))
    console.log(`Imported ${items.length} ${table} from data/${fileName} into SQLite.`)
  }
}
