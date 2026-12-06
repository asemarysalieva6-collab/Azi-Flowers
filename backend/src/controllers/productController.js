export function createProductController(productService) {
  return {
    async list(req, res, next) {
      try {
        res.json(await productService.list())
      } catch (error) {
        next(error)
      }
    },
    async getById(req, res, next) {
      try {
        const product = await productService.getById(req.params.id)
        if (!product) {
          res.status(404).json({ error: 'Product not found' })
          return
        }
        res.json(product)
      } catch (error) {
        next(error)
      }
    },
    async create(req, res, next) {
      try {
        if (!req.body.name || req.body.price === undefined) {
          res.status(400).json({ error: 'name and price are required' })
          return
        }
        const product = await productService.create(req.body)
        res.status(201).json(product)
      } catch (error) {
        next(error)
      }
    },
    async update(req, res, next) {
      try {
        const product = await productService.update(req.params.id, req.body)
        if (!product) {
          res.status(404).json({ error: 'Product not found' })
          return
        }
        res.json(product)
      } catch (error) {
        next(error)
      }
    },
    async remove(req, res, next) {
      try {
        const product = await productService.getById(req.params.id)
        if (!product) {
          res.status(404).json({ error: 'Product not found' })
          return
        }
        await productService.remove(req.params.id)
        res.status(204).send()
      } catch (error) {
        next(error)
      }
    },
  }
}
