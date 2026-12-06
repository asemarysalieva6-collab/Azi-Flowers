import { Search, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import { useShop } from '../../context/ShopContext.jsx'
import useEscapeKey from '../../hooks/useEscapeKey.js'

export default function SearchPanel({ onClose }) {
  const { t } = usePreferences()
  const { searchQuery, setSearchQuery } = useShop()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const inputRef = useRef(null)

  useEffect(() => { inputRef.current?.focus() }, [])
  useEscapeKey(true, onClose)

  return (
    <form
      className="search-panel"
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        if (pathname !== '/catalog') navigate('/catalog')
        onClose()
      }}
    >
      <label className="sr-only" htmlFor="product-search">{t('Поиск по букетам')}</label>
      <Search size={18} aria-hidden="true" />
      <input
        ref={inputRef}
        id="product-search"
        type="search"
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
        placeholder={t('Название, цветы или коллекция')}
        autoComplete="off"
      />
      <button type="button" className="search-close" aria-label={t('Закрыть поиск')} onClick={onClose}>
        <X size={19} />
      </button>
    </form>
  )
}
