import express from 'express'
import helmet from 'helmet'
import { createSupabaseClient } from './config/supabase.js'
import { createProductService } from './services/productService.js'
import { createProductController } from './controllers/productController.js'
import { createProductRoutes } from './routes/products.js'
import { createCorsMiddleware } from './middleware/cors.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'

export function createApp() {
  const app = express()
  const supabase = createSupabaseClient()
  const productService = createProductService(supabase)
  const productController = createProductController(productService)

  app.disable('x-powered-by')
  app.use(helmet())
  app.use(createCorsMiddleware())
  app.use(express.json({ limit: '1mb' }))

  app.get('/health', (req, res) => {
    res.json({ status: 'ok', service: 'azi-flowers-backend' })
  })
  app.use('/api/products', createProductRoutes(productController))

  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}
