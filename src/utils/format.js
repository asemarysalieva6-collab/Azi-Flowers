export const intlLocale = (locale) => (locale === 'en' ? 'en-US' : locale === 'ru' ? 'ru-RU' : 'ky-KG')

export function formatPrice(price, locale = 'ky') {
  const amount = new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits: 0 }).format(price)
  return `${amount} ${locale === 'en' ? 'KGS' : 'сом'}`
}

export function formatProductCount(count, locale, found) {
  if (locale === 'en') return `${count} ${count === 1 ? 'bouquet' : 'bouquets'}${found ? ' found' : ''}`
  if (locale === 'ru') {
    const lastTwo = count % 100
    const lastDigit = count % 10
    const noun = lastTwo >= 11 && lastTwo <= 14
      ? 'букетов'
      : lastDigit === 1 ? 'букет' : lastDigit >= 2 && lastDigit <= 4 ? 'букета' : 'букетов'
    return found ? `Найдено: ${count} ${noun}` : `${count} ${noun}`
  }
  return `${count} гүлдесте${found ? ' табылды' : ''}`
}

export function formatDate(value, locale, options = { year: 'numeric', month: 'long', day: 'numeric' }) {
  return new Intl.DateTimeFormat(intlLocale(locale), options).format(new Date(value))
}

export function getLocalDate(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export const priceFloor = (products) => Math.floor(Math.min(...products.map((product) => product.price)) / 1000) * 1000
export const priceCeil = (products) => Math.ceil(Math.max(...products.map((product) => product.price)) / 1000) * 1000
