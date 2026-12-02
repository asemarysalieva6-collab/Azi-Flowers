import flowersCategoryImage from './img/цветы.jpg'
import peonyCategoryImage from './img/пион.jpg'
import seasonalCategoryImage from './img/гул.jpg'

export const CART_STORAGE_KEY = 'azi-flowers-cart'
export const FAVORITES_STORAGE_KEY = 'azi-flowers-favorites'
export const LOCALE_STORAGE_KEY = 'azi-flowers-locale'
export const THEME_STORAGE_KEY = 'azi-flowers-theme'
export const LOCALES = ['ky', 'ru', 'en']
export const DELIVERY_FEE = 500
export const FREE_DELIVERY_THRESHOLD = 10600

export const SHOP_PHONE = '+996 999 33 82 34'
export const SHOP_PHONE_HREF = 'tel:+996999338234'
export const SHOP_EMAIL = 'asemarysalieva6@gmail.com'
export const TELEGRAM_URL = 'https://t.me/AZIflowersbot'
export const INSTAGRAM_URL = 'https://instagram.com'
// WhatsApp number in international digits, e.g. '996700123456'. Leave empty to hide the chat button.
export const WHATSAPP_NUMBER = ''

/** Must match DELIVERY_SLOTS in server/validation.js. */
export const DELIVERY_SLOTS = [
  { value: '09-12', label: '09:00–12:00', end: '12:00' },
  { value: '12-15', label: '12:00–15:00', end: '15:00' },
  { value: '15-18', label: '15:00–18:00', end: '18:00' },
  { value: '18-21', label: '18:00–21:00', end: '21:00' },
  { value: '21-24', label: '21:00–00:00', end: '24:00' },
]

export const FLOWER_TYPES = ['Розалар', 'Тюльпандар', 'Пиондор', 'Хризантемалар', 'Лилиялар', 'Гортензиялар', 'Эустомалар', 'Аралаш десте']
export const OCCASIONS = ['Туулган күн', 'Сүйүү күнү', 'Юбилей', 'Үйлөнүү тою', 'Күнүмдүк сюрприз']
export const SIZE_FORMATS = ['Кичинекей десте', 'Орточо десте', 'Чоң десте', 'Кутудагы гүлдөр', 'Корзинадагы гүлдөр']
export const COLORS = ['Кызыл', 'Ак', 'Кызгылт', 'Сары', 'Ар түрдүү']

/** URL query keys for catalog filters → product field matchers. */
export const FILTER_PARAMS = {
  flower: { options: FLOWER_TYPES, matches: (product, value) => product.flowerTypes?.includes(value) },
  occasion: { options: OCCASIONS, matches: (product, value) => product.occasions?.includes(value) },
  size: { options: SIZE_FORMATS, matches: (product, value) => product.sizeFormat === value },
  color: { options: COLORS, matches: (product, value) => product.colors?.includes(value) },
  tag: { options: ['Сезонное', 'Бестселлер'], matches: (product, value) => product.tag === value },
}

export const CATEGORIES = [
  { title: 'Для особенного дня', note: 'Цветы для ваших историй', image: flowersCategoryImage, to: '/catalog?occasion=Юбилей', large: true },
  { title: 'Просто так', note: 'Чтобы сказать больше', image: peonyCategoryImage, to: '/catalog?occasion=Күнүмдүк сюрприз' },
  { title: 'Сезонное', note: 'Сейчас в самом цвету', image: seasonalCategoryImage, to: '/catalog?tag=Сезонное' },
]

export const MENU_COLLECTIONS = [
  { icon: '🌹', label: 'Розы', to: '/catalog?flower=Розалар' },
  { icon: '💐', label: 'Сборные букеты', to: '/catalog?flower=Аралаш десте' },
  { icon: '📦', label: 'В шляпных коробках', to: '/catalog?size=Кутудагы гүлдөр' },
  { icon: '🎁', label: 'Подарки и открытки', to: '/catalog' },
]

export const NAV_LINKS = [
  { to: '/catalog', label: 'Букеты' },
  { to: '/booking', label: 'Бронирование' },
  { to: '/reviews', label: 'Отзывы' },
  { to: '/about', label: 'О нас' },
  { to: '/journal', label: 'Журнал' },
]

export const REVIEW_TAGS = [
  ['freshness', 'Свежесть'],
  ['photo-match', 'Соответствие фото'],
  ['delivery-speed', 'Скорость доставки'],
]

export const DEFAULT_PRODUCTS = [
  {
    id: 'quiet-morning',
    name: 'Нежный сборный букет',
    detail: 'Пионы, розы, гортензии и кустовые гвоздики',
    description: 'Пионы, розы и гортензии в нежных оттенках — красивый подарок для любого случая.',
    price: 7300,
    image: '/uploads/quiet-morning.jpg',
    tag: 'Бестселлер',
    flowerTypes: ['Пиондор', 'Розалар', 'Аралаш десте'],
    occasions: ['Туулган күн', 'Юбилей', 'Үйлөнүү тою'],
    sizeFormat: 'Чоң десте',
    colors: ['Кызгылт', 'Ак'],
  },
  {
    id: 'wild-garden',
    name: 'Голубая гортензия',
    detail: 'Пышные гортензии в голубых и розовых оттенках',
    description: 'Пышные голубые и розовые гортензии для яркого и воздушного подарка.',
    price: 5700,
    image: '/uploads/hydrangeas.jpg',
    tag: 'Сезонное',
    flowerTypes: ['Гортензиялар'],
    occasions: ['Туулган күн', 'Күнүмдүк сюрприз'],
    sizeFormat: 'Орточо десте',
    colors: ['Кызгылт', 'Ак', 'Ар түрдүү'],
  },
  {
    id: 'pink-reverie',
    name: 'Кустовые розы',
    detail: 'Нежные розовые розы с пышными бутонами',
    description: 'Розовые кустовые розы — классика для признания и тёплого сюрприза.',
    price: 7600,
    image: '/uploads/roses.jpg',
    tag: '',
    flowerTypes: ['Розалар'],
    occasions: ['Сүйүү күнү', 'Туулган күн'],
    sizeFormat: 'Кичинекей десте',
    colors: ['Кызгылт'],
  },
  {
    id: 'pink-lilies',
    name: 'Розовые лилии',
    detail: 'Ароматные лилии и свежая зелень',
    description: 'Розовые лилии с зеленью добавят празднику яркости и аромата.',
    price: 8200,
    image: '/uploads/lilies.jpg',
    tag: '',
    flowerTypes: ['Лилиялар'],
    occasions: ['Туулган күн', 'Юбилей', 'Үйлөнүү тою'],
    sizeFormat: 'Орточо десте',
    colors: ['Кызгылт'],
  },
  {
    id: 'peony-cloud',
    name: 'Облако пионов',
    detail: 'Пышные розовые садовые пионы',
    description: 'Пышные розовые пионы — романтичный букет для особенного дня.',
    price: 9000,
    image: '/uploads/peonies.jpg',
    tag: 'Сезонное',
    flowerTypes: ['Пиондор'],
    occasions: ['Туулган күн', 'Юбилей', 'Сүйүү күнү'],
    sizeFormat: 'Чоң десте',
    colors: ['Кызгылт'],
  },
  {
    id: 'spring-tulips',
    name: 'Весенние тюльпаны',
    detail: 'Яркие тюльпаны в белой упаковке',
    description: 'Розовые тюльпаны дарят лёгкое весеннее настроение.',
    price: 6500,
    image: '/uploads/tulips.jpg',
    tag: '',
    flowerTypes: ['Тюльпандар'],
    occasions: ['Туулган күн', 'Күнүмдүк сюрприз', 'Сүйүү күнү'],
    sizeFormat: 'Орточо десте',
    colors: ['Кызгылт'],
  },
  {
    id: 'white-eustoma',
    name: 'Белая эустома',
    detail: 'Белая эустома с нежными бутонами',
    description: 'Белая эустома с нежными бутонами — элегантный букет для поздравления.',
    price: 7200,
    image: '/uploads/eustoma.jpg',
    tag: '',
    flowerTypes: ['Эустомалар'],
    occasions: ['Туулган күн', 'Үйлөнүү тою', 'Күнүмдүк сюрприз'],
    sizeFormat: 'Орточо десте',
    colors: ['Ак'],
  },
]
