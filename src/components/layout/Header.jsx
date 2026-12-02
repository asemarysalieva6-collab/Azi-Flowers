import { Search } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { usePreferences } from '../../context/PreferencesContext.jsx'
import Wordmark from '../ui/Wordmark.jsx'
import AccountLink from './AccountLink.jsx'
import CartButton from './CartButton.jsx'
import FavoritesLink from './FavoritesLink.jsx'
import LanguageSwitcher from './LanguageSwitcher.jsx'
import MainNav from './MainNav.jsx'
import MenuToggle from './MenuToggle.jsx'
import MobileMenu from './MobileMenu.jsx'
import SearchPanel from './SearchPanel.jsx'
import ThemeToggle from './ThemeToggle.jsx'

export default function Header() {
  const { t } = usePreferences()
  const { pathname } = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const toggleRef = useRef(null)
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const closeSearch = useCallback(() => setSearchOpen(false), [])

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  return (
    <>
      <header className={`site-header ${menuOpen ? 'menu-open' : ''}`}>
        <MenuToggle ref={toggleRef} open={menuOpen} onToggle={() => setMenuOpen((open) => !open)} />
        <MainNav />
        <Wordmark />
        <div className="header-actions">
          <button
            className="icon-button search-button"
            type="button"
            aria-label={t('Поиск')}
            aria-expanded={searchOpen}
            aria-controls="product-search"
            onClick={() => setSearchOpen((open) => !open)}
          >
            <Search size={19} strokeWidth={1.7} />
          </button>
          <ThemeToggle />
          <FavoritesLink />
          <AccountLink />
          <LanguageSwitcher />
          <CartButton />
        </div>
        {searchOpen && <SearchPanel onClose={closeSearch} />}
      </header>
      <MobileMenu open={menuOpen} onClose={closeMenu} toggleRef={toggleRef} />
    </>
  )
}
