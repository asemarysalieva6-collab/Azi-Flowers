import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import AuthModal from '../account/AuthModal.jsx'
import CartDrawer from '../cart/CartDrawer.jsx'
import ScrollProgress from '../motion/ScrollProgress.jsx'
import Toast from '../ui/Toast.jsx'
import AnnouncementBar from './AnnouncementBar.jsx'
import Footer from './Footer.jsx'
import Header from './Header.jsx'
import WhatsAppButton from './WhatsAppButton.jsx'

/** Storefront shell: header, animated page outlet, footer, cart and toast. */
export default function Layout() {
  const { pathname } = useLocation()
  return (
    <>
      <ScrollProgress />
      <AnnouncementBar />
      <Header />
      <main id="home" key={pathname} className="page-transition">
        {/* Header and footer stay put while a lazily loaded page arrives. */}
        <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <CartDrawer />
      <AuthModal />
      <WhatsAppButton />
      <Toast />
    </>
  )
}
