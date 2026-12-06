import 'dotenv/config'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import { createDatabasePool } from './postgres-pool.js'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const source = process.env.DATABASE_FILE || path.join(root, 'data', 'azi.db')
const apply = process.argv.includes('--apply')
const productsOnly = process.argv.includes('--products-only')

if (!existsSync(source)) {
  throw new Error(`SQLite database not found: ${source}`)
}
if (!apply) {
  throw new Error('This migration writes customer data. Review the instructions, then rerun with --apply.')
}

const db = new DatabaseSync(source)
const database = createDatabasePool()
const parseJson = (value) => {
  try {
    return JSON.parse(value)
  } catch (error) {
    throw new Error(`Invalid JSON in SQLite migration source: ${error.message}`)
  }
}
const all = (table) => db.prepare(`SELECT * FROM ${table}`).all()

const products = all('products').map((row) => ({
  ...row,
  is_available: Boolean(row.is_available),
  flower_types: JSON.stringify(parseJson(row.flower_types)),
  occasions: JSON.stringify(parseJson(row.occasions)),
  colors: JSON.stringify(parseJson(row.colors)),
}))
const productImages = []
for (const product of products) {
  if (!product.image?.startsWith('/uploads/')) continue
  const match = /^\/uploads\/([a-z0-9][a-z0-9-]*\.jpg)$/i.exec(product.image)
  if (!match) throw new Error(`Unsupported product image path: ${product.image}`)
  const imagePath = path.join(root, 'data', 'product-images', match[1])
  if (!existsSync(imagePath)) throw new Error(`Missing product image required for migration: ${imagePath}`)
  productImages.push({
    id: match[1],
    data: await readFile(imagePath),
    content_type: 'image/jpeg',
    created_at: new Date().toISOString(),
  })
}

const parseRows = [
  ['orders', 'id', (row) => ({
    ...row,
    items: JSON.stringify(parseJson(row.items)),
    customer_id: row.customer_id ?? null,
    customer_email: row.customer_email ?? '',
  })],
  ['reservations', 'id', (row) => ({ ...row })],
  ['reviews', 'id', (row) => ({
    ...row,
    tags: JSON.stringify(parseJson(row.tags)),
    photos: JSON.stringify(parseJson(row.photos)),
    verified_buyer: Boolean(row.verified_buyer),
  })],
  ['posts', 'id', (row) => ({ ...row, published: Boolean(row.published) })],
  ['subscribers', 'email', (row) => ({ ...row })],
  ['customers', 'id', (row) => ({ ...row })],
  ['settings', 'key', (row) => ({ ...row })],
]

async function upsertRows(client, table, conflictColumn, records) {
  if (records.length === 0) return
  for (let offset = 0; offset < records.length; offset += 100) {
    const batch = records.slice(offset, offset + 100)
    const columns = Object.keys(batch[0])
    const values = []
    const tuples = batch.map((record) => {
      const placeholders = columns.map((column) => {
        values.push(record[column])
        return `$${values.length}`
      })
      return `(${placeholders.join(', ')})`
    })
    const updates = columns
      .filter((column) => column !== conflictColumn)
      .map((column) => `${column} = EXCLUDED.${column}`)
      .join(', ')
    const onConflict = updates
      ? `DO UPDATE SET ${updates}`
      : 'DO NOTHING'
    await client.query(
      `INSERT INTO public.${table} (${columns.join(', ')}) VALUES ${tuples.join(', ')}
       ON CONFLICT (${conflictColumn}) ${onConflict}`,
      values,
    )
  }
}

const client = await database.connect()
try {
  await client.query('BEGIN')
  await upsertRows(client, 'products', 'id', products)
  await upsertRows(client, 'product_images', 'id', productImages)
  if (!productsOnly) {
    for (const [table, conflictColumn, mapRow] of parseRows) {
      const records = all(table).map(mapRow)
      await upsertRows(client, table, conflictColumn, records)
      if (records.length > 0) console.log(`Migrated ${records.length} ${table} rows.`)
    }
  }
  await client.query('COMMIT')
  console.log(`Migrated ${products.length} products and ${productImages.length} product images${productsOnly ? ' (products only)' : ''}.`)
} catch (error) {
  await client.query('ROLLBACK')
  throw error
} finally {
  client.release()
  await database.end()
  db.close()
}
