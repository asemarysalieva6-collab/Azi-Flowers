import { randomUUID } from 'node:crypto'

export function createProductService(supabase) {
  return {
    async list() {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('position', { ascending: true })
        .order('created_at', { ascending: false })
      if (error) throw error
      return data
    },

    async getById(id) {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .maybeSingle()
      if (error) throw error
      return data
    },

    async create(input) {
      const now = new Date().toISOString()
      const record = {
        id: input.id || randomUUID(),
        name: input.name,
        detail: input.detail || '',
        description: input.description || '',
        price: Number(input.price),
        image: input.image || '',
        tag: input.tag || '',
        category: input.category || '',
        is_available: input.is_available ?? true,
        flower_types: input.flower_types || [],
        occasions: input.occasions || [],
        size_format: input.size_format || '',
        colors: input.colors || [],
        position: Number(input.position || 0),
        created_at: now,
        updated_at: now,
      }
      const { data, error } = await supabase
        .from('products')
        .insert(record)
        .select('*')
        .single()
      if (error) throw error
      return data
    },

    async update(id, input) {
      const allowed = [
        'name',
        'detail',
        'description',
        'price',
        'image',
        'tag',
        'category',
        'is_available',
        'flower_types',
        'occasions',
        'size_format',
        'colors',
        'position',
      ]
      const updates = Object.fromEntries(
        allowed
          .filter((key) => input[key] !== undefined)
          .map((key) => [
            key,
            ['price', 'position'].includes(key) ? Number(input[key]) : input[key],
          ]),
      )
      updates.updated_at = new Date().toISOString()

      const { data, error } = await supabase
        .from('products')
        .update(updates)
        .eq('id', id)
        .select('*')
        .maybeSingle()
      if (error) throw error
      return data
    },

    async remove(id) {
      const { error } = await supabase.from('products').delete().eq('id', id)
      if (error) throw error
      return true
    },
  }
}
