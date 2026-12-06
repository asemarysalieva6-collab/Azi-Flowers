import 'dotenv/config'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createDatabasePool } from './postgres-pool.js'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const schema = await readFile(path.join(root, 'backend', 'schema.sql'), 'utf8')
const database = createDatabasePool()

try {
  await database.query(schema)
  console.log('Supabase application tables are ready.')
} finally {
  await database.end()
}
