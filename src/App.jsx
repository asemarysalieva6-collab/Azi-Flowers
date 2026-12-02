import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import Preloader from './components/motion/Preloader.jsx'
import ScrollToTop from './components/motion/ScrollToTop.jsx'
import useMotion from './hooks/useMotion.js'
import HomePage from './pages/HomePage.jsx'

// Only the home page ships in the main bundle; every other page is its own chunk.
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'))
const AccountPage = lazy(() => import('./pages/AccountPage.jsx'))
const BookingPage = lazy(() => import('./pages/BookingPage.jsx'))
const CatalogPage = lazy(() => import('./pages/CatalogPage.jsx'))
const FavoritesPage = lazy(() => import('./pages/FavoritesPage.jsx'))
const JournalPage = lazy(() => import('./pages/JournalPage.jsx'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'))
const PrivacyPage = lazy(() => import('./pages/PrivacyPage.jsx'))
const ProductPage = lazy(() => import('./pages/ProductPage.jsx'))
const ReviewsPage = lazy(() => import('./pages/ReviewsPage.jsx'))

const AdminLayout = lazy(() => import('./components/admin/AdminLayout.jsx'))
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage.jsx'))
const adminSection = (name) => lazy(() => import('./pages/admin/AdminSectionPages.jsx').then((module) => ({ default: module[name] })))
const AdminProductsPage = adminSection('AdminProductsPage')
const AdminOrdersPage = adminSection('AdminOrdersPage')
const AdminReservationsPage = adminSection('AdminReservationsPage')
const AdminPostsPage = adminSection('AdminPostsPage')
const AdminReviewsPage = adminSection('AdminReviewsPage')
const AdminSubscribersPage = adminSection('AdminSubscribersPage')
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'))

export default function App() {
  useMotion()
  return (
    <>
      <Preloader />
      <ScrollToTop />
      <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="catalog" element={<CatalogPage />} />
            <Route path="catalog/:productId" element={<ProductPage />} />
            <Route path="favorites" element={<FavoritesPage />} />
            <Route path="account" element={<AccountPage />} />
            <Route path="booking" element={<BookingPage />} />
            <Route path="reviews" element={<ReviewsPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="journal" element={<JournalPage />} />
            <Route path="privacy" element={<PrivacyPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route path="login" element={<LoginPage />} />
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="reservations" element={<AdminReservationsPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="reviews" element={<AdminReviewsPage />} />
            <Route path="posts" element={<AdminPostsPage />} />
            <Route path="subscribers" element={<AdminSubscribersPage />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
          {/* Old static-page URLs */}
          <Route path="posts" element={<Navigate to="/journal" replace />} />
          <Route path="login.html" element={<Navigate to="/login" replace />} />
          <Route path="admin.html" element={<Navigate to="/admin" replace />} />
        </Routes>
      </Suspense>
    </>
  )
}
