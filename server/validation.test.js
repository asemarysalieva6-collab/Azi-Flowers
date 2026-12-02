import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { normalizeEmail, normalizePhone, validateOrder, validateProduct, validateReservation, validateReview } from './validation.js'

const products = [
  { id: 'rose', name: 'Розы', price: 6000, isAvailable: true },
  { id: 'gone', name: 'Нет', price: 5000, isAvailable: false },
]
const clock = { today: '2026-11-16', time: '14:20' }
const order = (overrides = {}) => ({
  name: 'Айгерим',
  phone: '0700 123 456',
  address: 'Бишкек, ул. Киевская 1',
  items: [{ id: 'rose', quantity: 2 }],
  deliveryDate: '2026-11-17',
  deliverySlot: '12-15',
  consent: true,
  ...overrides,
})

describe('normalizePhone', () => {
  it('formats Kyrgyz numbers written in any common way', () => {
    for (const input of ['0700123456', '700 123 456', '+996 700 123 456', '996700123456', '(0555) 12-34-56']) {
      assert.match(normalizePhone(input), /^\+996 \d{3} \d{3} \d{3}$/, input)
    }
    assert.equal(normalizePhone('0700123456'), '+996 700 123 456')
  })
  it('accepts international numbers with a plus', () => {
    assert.equal(normalizePhone('+7 495 123-45-67'), '+74951234567')
  })
  it('rejects junk and impossible Kyrgyz numbers', () => {
    for (const input of ['456789076', '12345', 'call me', '996703434343'.slice(0, 11), '0100123456', '']) {
      assert.equal(normalizePhone(input), null, input)
    }
  })
})

describe('normalizeEmail', () => {
  it('lowercases valid addresses and rejects invalid ones', () => {
    assert.equal(normalizeEmail('  Hello@Example.KG '), 'hello@example.kg')
    assert.equal(normalizeEmail('not-an-email'), null)
  })
})

describe('validateOrder', () => {
  it('computes totals from server prices and normalises the phone', () => {
    const result = validateOrder(order({ items: [{ id: 'rose', quantity: 2, price: 1 }] }), products, clock)
    assert.equal(result.subtotal, 12000)
    assert.equal(result.deliveryFee, 0)
    assert.equal(result.total, 12000)
    assert.equal(result.phone, '+996 700 123 456')
  })
  it('charges delivery below the free threshold', () => {
    const result = validateOrder(order({ items: [{ id: 'rose', quantity: 1 }] }), products, clock)
    assert.equal(result.deliveryFee, 500)
  })
  it('requires consent, a valid phone and an available product', () => {
    assert.equal(validateOrder(order({ consent: false }), products, clock), null)
    assert.equal(validateOrder(order({ phone: '456789076' }), products, clock), null)
    assert.equal(validateOrder(order({ items: [{ id: 'gone', quantity: 1 }] }), products, clock), null)
  })
  it('rejects past dates and delivery slots that are already over today', () => {
    assert.equal(validateOrder(order({ deliveryDate: '2026-11-15' }), products, clock), null)
    assert.equal(validateOrder(order({ deliveryDate: '2026-11-16', deliverySlot: '12-15' }), products, clock), null)
    assert.ok(validateOrder(order({ deliveryDate: '2026-11-16', deliverySlot: '18-21' }), products, clock))
    assert.equal(validateOrder(order({ deliverySlot: '25-26' }), products, clock), null)
  })
  it('flags honeypot submissions as spam', () => {
    assert.deepEqual(validateOrder(order({ website: 'http://spam' }), products, clock), { spam: true })
  })
})

describe('validateReservation', () => {
  const reservation = (overrides = {}) => ({
    name: 'Нурлан', phone: '+996 555 123 456', productId: 'rose', quantity: 1, date: '2026-11-18', time: '10:00', consent: true, ...overrides,
  })
  it('accepts a future pickup', () => {
    assert.equal(validateReservation(reservation(), products, clock).productName, 'Розы')
  })
  it('rejects a past time and reports unavailable bouquets', () => {
    assert.equal(validateReservation(reservation({ date: '2026-11-16', time: '09:00' }), products, clock), null)
    assert.deepEqual(validateReservation(reservation({ productId: 'gone' }), products, clock), { unavailable: true })
  })
})

describe('validateReview', () => {
  it('requires consent and a long enough text', () => {
    const review = { productId: 'service', rating: 5, name: 'Аня', text: 'Очень красивые цветы!', tags: [], photos: [], consent: true }
    assert.ok(validateReview(review, products))
    assert.equal(validateReview({ ...review, consent: undefined }, products), null)
    assert.equal(validateReview({ ...review, text: 'ok' }, products), null)
  })
})

describe('validateProduct', () => {
  const product = { name: 'Пионы', detail: '', description: '', price: 9000, category: 'mono', isAvailable: true }
  it('needs an image when creating but not when editing', () => {
    assert.equal(validateProduct(product, { requireImage: true }), null)
    assert.ok(validateProduct(product, { requireImage: false }))
  })
  it('only allows known filter values', () => {
    assert.ok(validateProduct({ ...product, flowerTypes: ['Пиондор'], colors: ['Ак'], sizeFormat: 'Чоң десте' }, { requireImage: false }))
    assert.equal(validateProduct({ ...product, colors: ['Зелёный'] }, { requireImage: false }), null)
  })
})
