const now = () => new Date().toISOString()
const parseJson = (value, fallback = []) => {
  if (Array.isArray(value)) return value
  if (typeof value !== 'string') return fallback
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

const mapProduct = (row) => row && ({
  id: row.id,
  name: row.name,
  detail: row.detail,
  description: row.description,
  price: Number(row.price),
  image: row.image,
  tag: row.tag,
  category: row.category,
  isAvailable: row.is_available,
  flowerTypes: parseJson(row.flower_types),
  occasions: parseJson(row.occasions),
  sizeFormat: row.size_format,
  colors: parseJson(row.colors),
})

const mapOrder = (row) => row && ({
  id: row.id,
  name: row.name,
  phone: row.phone,
  address: row.address,
  notes: row.notes,
  items: parseJson(row.items),
  subtotal: Number(row.subtotal),
  deliveryFee: Number(row.delivery_fee),
  total: Number(row.total),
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

const mapReservation = (row) => row && ({
  id: row.id,
  name: row.name,
  phone: row.phone,
  productId: row.product_id,
  productName: row.product_name,
  unitPrice: Number(row.unit_price),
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

const mapReview = (row) => row && ({
  id: row.id,
  productId: row.product_id,
  rating: row.rating,
  name: row.name,
  text: row.text,
  tags: parseJson(row.tags),
  photos: parseJson(row.photos),
  verifiedBuyer: row.verified_buyer,
  status: row.status,
  createdAt: row.created_at,
})

const mapPost = (row) => row && ({
  id: row.id,
  title: row.title,
  excerpt: row.excerpt,
  body: row.body,
  published: row.published,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
})

const mapCustomer = (row) => row && ({
  id: row.id,
  email: row.email,
  name: row.name,
  phone: row.phone,
  passwordHash: row.password_hash,
  sessionVersion: row.session_version,
  createdAt: row.created_at,
})

const many = async (pool, sql, values = []) => (await pool.query(sql, values)).rows
const one = async (pool, sql, values = []) => (await pool.query(sql, values)).rows[0] ?? null

export function createPostgresStore(pool) {
  const products = {
    async all() {
      return (await many(pool, 'SELECT * FROM public.products ORDER BY position, created_at')).map(mapProduct)
    },
    async get(id) {
      return mapProduct(await one(pool, 'SELECT * FROM public.products WHERE id = $1', [id]))
    },
    async nameTaken(name, exceptId = '') {
      const rows = await many(pool, 'SELECT id, name FROM public.products')
      const wanted = name.trim().toLocaleLowerCase('ru')
      return rows.some((row) => row.id !== exceptId && row.name.trim().toLocaleLowerCase('ru') === wanted)
    },
    async insert(product) {
      const latest = await one(pool, 'SELECT COALESCE(MAX(position), 0) + 1 AS next FROM public.products')
      const stamp = now()
      const row = {
        id: product.id,
        name: product.name,
        detail: product.detail ?? '',
        description: product.description ?? '',
        price: product.price,
        image: product.image,
        tag: product.tag ?? '',
        category: product.category ?? '',
        is_available: product.isAvailable !== false,
        flower_types: JSON.stringify(product.flowerTypes ?? []),
        occasions: JSON.stringify(product.occasions ?? []),
        size_format: product.sizeFormat ?? '',
        colors: JSON.stringify(product.colors ?? []),
        position: product.position ?? latest.next,
        created_at: stamp,
        updated_at: stamp,
      }
      const values = Object.values(row)
      const placeholders = values.map((value, index) => `$${index + 1}`).join(', ')
      return mapProduct(await one(
        pool,
        `INSERT INTO public.products (${Object.keys(row).join(', ')}) VALUES (${placeholders}) RETURNING *`,
        values,
      ))
    },
    async update(id, fields) {
      const columns = {
        name: 'name',
        detail: 'detail',
        description: 'description',
        price: 'price',
        image: 'image',
        tag: 'tag',
        category: 'category',
        isAvailable: 'is_available',
        flowerTypes: 'flower_types',
        occasions: 'occasions',
        sizeFormat: 'size_format',
        colors: 'colors',
        position: 'position',
      }
      const updates = Object.entries(fields)
        .filter(([key]) => columns[key])
        .map(([key, value]) => [columns[key], ['flowerTypes', 'occasions', 'colors'].includes(key) ? JSON.stringify(value) : value])
      updates.push(['updated_at', now()])
      const assignments = updates.map(([column], index) => `${column} = $${index + 1}`).join(', ')
      const values = [...updates.map(([, value]) => value), id]
      return mapProduct(await one(
        pool,
        `UPDATE public.products SET ${assignments} WHERE id = $${values.length} RETURNING *`,
        values,
      ))
    },
    async remove(id) {
      return mapProduct(await one(pool, 'DELETE FROM public.products WHERE id = $1 RETURNING *', [id]))
    },
  }

  const orders = {
    async all() {
      return (await many(pool, 'SELECT * FROM public.orders ORDER BY created_at DESC')).map(mapOrder)
    },
    async get(id) {
      return mapOrder(await one(pool, 'SELECT * FROM public.orders WHERE id = $1', [id]))
    },
    async insert(order) {
      const stamp = order.createdAt ?? now()
      const row = {
        id: order.id,
        name: order.name,
        phone: order.phone,
        address: order.address,
        notes: order.notes ?? '',
        items: JSON.stringify(order.items),
        subtotal: order.subtotal,
        delivery_fee: order.deliveryFee,
        total: order.total,
        delivery_date: order.deliveryDate ?? '',
        delivery_slot: order.deliverySlot ?? '',
        status: order.status ?? 'new',
        notification_status: order.notificationStatus ?? 'pending',
        telegram_message_id: order.telegramMessageId ?? null,
        customer_id: order.customerId ?? null,
        customer_email: order.customerEmail ?? '',
        created_at: stamp,
        updated_at: order.updatedAt ?? stamp,
      }
      const values = Object.values(row)
      const placeholders = values.map((value, index) => `$${index + 1}`).join(', ')
      return mapOrder(await one(
        pool,
        `INSERT INTO public.orders (${Object.keys(row).join(', ')}) VALUES (${placeholders}) RETURNING *`,
        values,
      ))
    },
    async byCustomer(customerId) {
      return (await many(pool, 'SELECT * FROM public.orders WHERE customer_id = $1 ORDER BY created_at DESC', [customerId])).map(mapOrder)
    },
    async setStatus(id, status) {
      return mapOrder(await one(pool,
        'UPDATE public.orders SET status = $1, updated_at = $2 WHERE id = $3 RETURNING *',
        [status, now(), id],
      ))
    },
    async setNotification(id, notificationStatus, telegramMessageId = null) {
      return mapOrder(await one(pool, `UPDATE public.orders
        SET notification_status = $1, telegram_message_id = COALESCE($2, telegram_message_id), updated_at = $3
        WHERE id = $4 RETURNING *`, [notificationStatus, telegramMessageId, now(), id]))
    },
  }

  const reservations = {
    async all() {
      return (await many(pool, 'SELECT * FROM public.reservations ORDER BY created_at DESC')).map(mapReservation)
    },
    async get(id) {
      return mapReservation(await one(pool, 'SELECT * FROM public.reservations WHERE id = $1', [id]))
    },
    async insert(item) {
      const stamp = item.createdAt ?? now()
      const row = {
        id: item.id,
        name: item.name,
        phone: item.phone,
        product_id: item.productId,
        product_name: item.productName,
        unit_price: item.unitPrice,
        quantity: item.quantity,
        date: item.date,
        time: item.time,
        wishes: item.wishes ?? '',
        status: item.status ?? 'pending',
        notification_status: item.notificationStatus ?? 'pending',
        telegram_message_id: item.telegramMessageId ?? null,
        created_at: stamp,
        updated_at: item.updatedAt ?? stamp,
      }
      const values = Object.values(row)
      const placeholders = values.map((value, index) => `$${index + 1}`).join(', ')
      return mapReservation(await one(
        pool,
        `INSERT INTO public.reservations (${Object.keys(row).join(', ')}) VALUES (${placeholders}) RETURNING *`,
        values,
      ))
    },
    async setStatus(id, status) {
      return mapReservation(await one(pool,
        'UPDATE public.reservations SET status = $1, updated_at = $2 WHERE id = $3 RETURNING *',
        [status, now(), id],
      ))
    },
    async setNotification(id, notificationStatus, telegramMessageId = null) {
      return mapReservation(await one(pool, `UPDATE public.reservations
        SET notification_status = $1, telegram_message_id = COALESCE($2, telegram_message_id), updated_at = $3
        WHERE id = $4 RETURNING *`, [notificationStatus, telegramMessageId, now(), id]))
    },
  }

  const reviews = {
    async all() {
      return (await many(pool, 'SELECT * FROM public.reviews ORDER BY created_at DESC')).map(mapReview)
    },
    async published(productId) {
      const values = productId ? ['published', productId] : ['published']
      const where = productId ? 'status = $1 AND product_id = $2' : 'status = $1'
      return (await many(pool, `SELECT * FROM public.reviews WHERE ${where} ORDER BY created_at DESC`, values)).map(mapReview)
    },
    async get(id) {
      return mapReview(await one(pool, 'SELECT * FROM public.reviews WHERE id = $1', [id]))
    },
    async insert(review) {
      const row = {
        id: review.id,
        product_id: review.productId,
        rating: review.rating,
        name: review.name,
        text: review.text,
        tags: JSON.stringify(review.tags ?? []),
        photos: JSON.stringify(review.photos ?? []),
        verified_buyer: Boolean(review.verifiedBuyer),
        status: review.status ?? 'pending',
        created_at: review.createdAt ?? now(),
      }
      const values = Object.values(row)
      const placeholders = values.map((value, index) => `$${index + 1}`).join(', ')
      return mapReview(await one(
        pool,
        `INSERT INTO public.reviews (${Object.keys(row).join(', ')}) VALUES (${placeholders}) RETURNING *`,
        values,
      ))
    },
    async setStatus(id, status) {
      return mapReview(await one(pool, 'UPDATE public.reviews SET status = $1 WHERE id = $2 RETURNING *', [status, id]))
    },
    async remove(id) {
      return Boolean(await one(pool, 'DELETE FROM public.reviews WHERE id = $1 RETURNING id', [id]))
    },
  }

  const posts = {
    async all() {
      return (await many(pool, 'SELECT * FROM public.posts ORDER BY created_at DESC')).map(mapPost)
    },
    async published() {
      return (await many(pool, 'SELECT * FROM public.posts WHERE published = true ORDER BY created_at DESC')).map(mapPost)
    },
    async get(id) {
      return mapPost(await one(pool, 'SELECT * FROM public.posts WHERE id = $1', [id]))
    },
    async insert(post) {
      const stamp = post.createdAt ?? now()
      const row = {
        id: post.id,
        title: post.title,
        excerpt: post.excerpt ?? '',
        body: post.body,
        published: Boolean(post.published),
        created_at: stamp,
        updated_at: post.updatedAt ?? stamp,
      }
      const values = Object.values(row)
      const placeholders = values.map((value, index) => `$${index + 1}`).join(', ')
      return mapPost(await one(
        pool,
        `INSERT INTO public.posts (${Object.keys(row).join(', ')}) VALUES (${placeholders}) RETURNING *`,
        values,
      ))
    },
    async update(id, fields) {
      return mapPost(await one(pool, `UPDATE public.posts
        SET title = $1, excerpt = $2, body = $3, published = $4, updated_at = $5
        WHERE id = $6 RETURNING *`, [
        fields.title, fields.excerpt, fields.body, Boolean(fields.published), now(), id,
      ]))
    },
    async remove(id) {
      return Boolean(await one(pool, 'DELETE FROM public.posts WHERE id = $1 RETURNING id', [id]))
    },
  }

  const subscribers = {
    async all() {
      const rows = await many(pool, 'SELECT email, locale, created_at FROM public.subscribers ORDER BY created_at DESC')
      return rows.map((row) => ({ email: row.email, locale: row.locale, createdAt: row.created_at }))
    },
    async add(email, locale) {
      return Boolean(await one(pool, `INSERT INTO public.subscribers (email, locale, created_at)
        VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING RETURNING email`, [email, locale, now()]))
    },
    async remove(email) {
      return Boolean(await one(pool, 'DELETE FROM public.subscribers WHERE email = $1 RETURNING email', [email]))
    },
  }

  const settings = {
    async get(key) {
      return (await one(pool, 'SELECT value FROM public.settings WHERE key = $1', [key]))?.value ?? null
    },
    async set(key, value) {
      await pool.query(`INSERT INTO public.settings (key, value) VALUES ($1, $2)
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [key, String(value)])
    },
  }

  const customers = {
    async get(id) {
      return mapCustomer(await one(pool, 'SELECT * FROM public.customers WHERE id = $1', [id]))
    },
    async byEmail(email) {
      return mapCustomer(await one(pool, 'SELECT * FROM public.customers WHERE email = $1', [email]))
    },
    async insert(customer) {
      const stamp = now()
      return mapCustomer(await one(pool, `INSERT INTO public.customers
        (id, email, name, phone, password_hash, session_version, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, 0, $6, $6) RETURNING *`,
      [customer.id, customer.email, customer.name, customer.phone, customer.passwordHash, stamp]))
    },
    async updateProfile(id, { name, phone }) {
      return mapCustomer(await one(pool, `UPDATE public.customers
        SET name = $1, phone = $2, updated_at = $3 WHERE id = $4 RETURNING *`, [name, phone, now(), id]))
    },
    async setPassword(id, passwordHash) {
      return mapCustomer(await one(pool, `UPDATE public.customers
        SET password_hash = $1, session_version = session_version + 1, updated_at = $2
        WHERE id = $3 RETURNING *`, [passwordHash, now(), id]))
    },
  }

  const images = {
    async get(id) {
      return one(pool, 'SELECT id, data, content_type FROM public.product_images WHERE id = $1', [id])
    },
    async insert(id, data, contentType = 'image/jpeg') {
      await pool.query(`INSERT INTO public.product_images (id, data, content_type, created_at)
        VALUES ($1, $2, $3, $4)`, [id, data, contentType, now()])
    },
    async remove(id) {
      return Boolean(await one(pool, 'DELETE FROM public.product_images WHERE id = $1 RETURNING id', [id]))
    },
  }

  return {
    products,
    orders,
    reservations,
    reviews,
    posts,
    subscribers,
    settings,
    customers,
    images,
    async healthCheck() {
      await pool.query('SELECT 1 FROM public.products LIMIT 1')
    },
  }
}
