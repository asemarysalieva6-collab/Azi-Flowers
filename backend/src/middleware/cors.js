import cors from 'cors'

export function createCorsMiddleware() {
  const configured = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

  return cors({
    origin(origin, callback) {
      if (!origin || configured.length === 0 || configured.includes(origin)) {
        callback(null, true)
        return
      }
      const error = new Error('Origin is not allowed by CORS')
      error.status = 403
      callback(error)
    },
  })
}
