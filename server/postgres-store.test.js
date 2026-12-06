import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { createPostgresStore } from './postgres-store.js'

describe('createPostgresStore', () => {
  it('maps database product fields and preserves JSON arrays', async () => {
    const pool = {
      async query(sql) {
        assert.match(sql, /SELECT \* FROM public\.products/)
        return {
          rows: [{
            id: 'rose',
            name: 'Розы',
            price: '1200',
            is_available: false,
            flower_types: ['Розалар'],
            occasions: '["Туулган күн"]',
            colors: null,
          }],
        }
      },
    }

    const store = createPostgresStore(pool)
    assert.deepEqual(await store.products.all(), [{
      id: 'rose',
      name: 'Розы',
      detail: undefined,
      description: undefined,
      price: 1200,
      image: undefined,
      tag: undefined,
      category: undefined,
      isAvailable: false,
      flowerTypes: ['Розалар'],
      occasions: ['Туулган күн'],
      sizeFormat: undefined,
      colors: [],
    }])
  })

  it('passes order values as parameters and maps the returned row', async () => {
    let received
    const pool = {
      async query(sql, values) {
        received = { sql, values }
        return {
          rows: [{
            id: 'order-1',
            name: 'Айгерим',
            items: [{ id: 'rose', quantity: 1 }],
            subtotal: '1200',
            delivery_fee: '500',
            total: '1700',
            created_at: '2026-01-01T00:00:00.000Z',
          }],
        }
      },
    }
    const store = createPostgresStore(pool)

    const order = await store.orders.insert({
      id: 'order-1',
      name: 'Айгерим',
      phone: '+996 700 123 456',
      address: 'Бишкек',
      items: [{ id: 'rose', quantity: 1 }],
      subtotal: 1200,
      deliveryFee: 500,
      total: 1700,
    })

    assert.match(received.sql, /INSERT INTO public\.orders/)
    assert.equal(received.values[0], 'order-1')
    assert.equal(received.values[5], '[{"id":"rose","quantity":1}]')
    assert.deepEqual(order.items, [{ id: 'rose', quantity: 1 }])
    assert.equal(order.total, 1700)
    assert.equal(order.customerId, null)
  })

  it('propagates database errors instead of returning success-shaped fallbacks', async () => {
    const expected = new Error('query failed')
    const store = createPostgresStore({
      async query() {
        throw expected
      },
    })

    await assert.rejects(store.products.all(), expected)
  })
})
