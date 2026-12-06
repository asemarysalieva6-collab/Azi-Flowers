import { Pool } from 'pg'

export function createDatabasePool() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString || !/^postgres(?:ql)?:\/\//i.test(connectionString)) {
    throw new Error('DATABASE_URL must be a PostgreSQL connection URL')
  }

  return new Pool({
    connectionString,
    max: Number(process.env.DB_POOL_SIZE || 10),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  })
}
