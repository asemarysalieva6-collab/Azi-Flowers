import { ArrowRight, Share2, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import ProductGrid from '../components/catalog/ProductGrid.jsx'
import PageHero from '../components/home/PageHero.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import { useAccount } from '../context/AccountContext.jsx'
import { usePreferences } from '../context/PreferencesContext.jsx'
import { useShop } from '../context/ShopContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import useDocumentTitle from '../hooks/useDocumentTitle.js'

export default function FavoritesPage() {
  const { t } = usePreferences()
  const { showToast } = useToast()
  const { products, favorites, clearFavorites, addAllFavoritesToCart } = useShop()
  const { requireAccount } = useAccount()
  const favoriteProducts = products.filter((product) => favorites.includes(product.id))
  useDocumentTitle('Избранное')

  async function share() {
    const url = new URL('/favorites', window.location.origin)
    url.searchParams.set('favorites', favorites.join(','))
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard access is unavailable.')
      await navigator.clipboard.writeText(url.toString())
      showToast('Ссылка на избранное скопирована')
    } catch (error) {
      console.error('Could not copy the favourites link.', error)
      showToast('Не удалось скопировать ссылку. Проверьте разрешение на доступ к буферу обмена.', 'error')
    }
  }

  return (
    <>
      <PageHero eyebrow={t('Сохранённые букеты')} title={t('Избранное')} accent={`(${favorites.length})`} />
      <section className="favorites-section section-pad" id="favorites" aria-label={t('Избранное')}>
        {favoriteProducts.length > 0 ? (
          <>
            <div className="favorites-actions" data-reveal>
              <button className="favorites-action" type="button" onClick={share}><Share2 size={15} />{t('Поделиться')}</button>
              <button className="favorites-action" type="button" onClick={clearFavorites}><Trash2 size={15} />{t('Очистить всё')}</button>
              <button className="button button-dark favorites-add-all button-shine" type="button" onClick={() => requireAccount(addAllFavoritesToCart)}>
                {t('Добавить всё в корзину')}<ArrowRight size={16} />
              </button>
            </div>
            <ProductGrid products={favoriteProducts} />
          </>
        ) : (
          <EmptyState icon="♡" title={t('В избранном пока пусто')} className="favorites-empty">
            <Link className="button button-dark" to="/catalog">{t('Выбрать букет')} <ArrowRight size={16} /></Link>
          </EmptyState>
        )}
      </section>
    </>
  )
}
