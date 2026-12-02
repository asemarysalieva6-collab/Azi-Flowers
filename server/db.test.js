import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, describe, it } from 'node:test'
import { openDatabase } from './db.js'

const directory = mkdtempSync(path.join(tmpdir(), 'azi-db-'))
after(() => rmSync(directory, { recursive: true, force: true }))

describe('openDatabase', () => {
  it('imports legacy JSON once and keeps API shapes', () => {
    writeFileSync(path.join(directory, 'products.json'), JSON.stringify([
      { id: 'a', name: 'Розы', detail: 'd', description: '', price: 100, image: '/uploads/a.jpg', tag: '', flowerTypes: ['Розалар'], occasions: [], sizeFormat: '', colors: [] },
    ]))
    writeFileSync(path.join(directory, 'orders.json'), JSON.stringify([
      { id: 'o1', name: 'Аня', phone: '+996 700 000 000', address: 'Бишкек', notes: '', items: [{ id: 'a', name: 'Розы', quantity: 1, price: 100 }], subtotal: 100, deliveryFee: 500, total: 600, status: 'new', notificationStatus: 'sent', createdAt: '2026-11-01T10:00:00.000Z' },
    ]))
    const file = path.join(directory, 'test.db')
    const first = openDatabase(file, { legacyDataDirectory: directory })
    assert.equal(first.products.all().length, 1)
    assert.deepEqual(first.products.get('a').flowerTypes, ['Розалар'])
    assert.equal(first.products.get('a').isAvailable, true)
    assert.equal(first.orders.get('o1').items[0].name, 'Розы')
    first.db.close()

    // Re-opening must not duplicate the import.
    const second = openDatabase(file, { legacyDataDirectory: directory })
    assert.equal(second.products.all().length, 1)
    second.db.close()
  })

  it('updates statuses, products and subscribers', () => {
    const store = openDatabase(':memory:')
    store.products.insert({ id: 'p', name: 'Тюльпаны', price: 500, image: '/x.jpg' })
    assert.equal(store.products.nameTaken('ТЮЛЬПАНЫ'), true)
    assert.equal(store.products.nameTaken('Тюльпаны', 'p'), false)
    assert.equal(store.products.update('p', { price: 700, isAvailable: false }).isAvailable, false)

    store.orders.insert({ id: 'o', name: 'A', phone: '+1', address: 'x', items: [], subtotal: 0, deliveryFee: 0, total: 0 })
    assert.equal(store.orders.setStatus('o', 'confirmed').status, 'confirmed')
    assert.equal(store.orders.setNotification('o', 'sent', 42).telegramMessageId, 42)

    assert.equal(store.subscribers.add('a@b.kg', 'ru'), true)
    assert.equal(store.subscribers.add('a@b.kg', 'ru'), false)
    assert.equal(store.subscribers.all().length, 1)
    store.db.close()
  })
})
