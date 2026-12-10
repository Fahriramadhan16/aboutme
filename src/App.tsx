import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import AppLayout from './layouts/AppLayout'
import HomePage from './pages/HomePage'

const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const GalleryPage = lazy(() => import('./pages/GalleryPage'))

export default function App() {
  return (
    <HashRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/admin" element={<Suspense fallback={<div className="route-loading" />}><AdminLoginPage /></Suspense>} />
          <Route path="/dashboard" element={<Suspense fallback={<div className="route-loading" />}><DashboardPage /></Suspense>} />
          <Route path="/gallery" element={<Suspense fallback={<div className="route-loading" />}><GalleryPage /></Suspense>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </HashRouter>
  )
}
