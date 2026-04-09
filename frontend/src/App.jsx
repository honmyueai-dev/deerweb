import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ConfigProvider } from 'antd'
import zhTW from 'antd/locale/zh_TW'
import MainLayout from './components/MainLayout'
import HomePage from './pages/HomePage'
import DeerPage from './pages/DeerPage'
import ProductPage from './pages/ProductPage'
import CustomerPage from './pages/CustomerPage'
import SalePage from './pages/SalePage'
import BloodlinePage from './pages/BloodlinePage'
import HarvestPage from './pages/HarvestPage'
import NotFoundPage from './pages/NotFoundPage'
import LoginPage from './pages/LoginPage'
import AccountPage from './pages/AccountPage'
import { isAuthenticated } from './auth'

function RequireAuth({ children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />
  }
  return children
}

function PublicOnly({ children }) {
  if (isAuthenticated()) {
    return <Navigate to="/" replace />
  }
  return children
}

function App() {
  return (
    <ConfigProvider
      locale={zhTW}
      theme={{
        token: {
          colorPrimary: '#b76e3b',
          colorInfo: '#b76e3b',
          borderRadius: 18,
          colorBgLayout: '#fff7ef',
          fontFamily: '"Segoe UI", "Noto Sans TC", sans-serif',
        },
      }}
    >
      <BrowserRouter>
        <Routes>
          <Route
            path="/login"
            element={(
              <PublicOnly>
                <LoginPage />
              </PublicOnly>
            )}
          />
          <Route
            element={(
              <RequireAuth>
                <MainLayout />
              </RequireAuth>
            )}
          >
            <Route index element={<HomePage />} />
            <Route path="/deer" element={<DeerPage />} />
            <Route path="/products" element={<ProductPage />} />
            <Route path="/customers" element={<CustomerPage />} />
            <Route path="/sales" element={<SalePage />} />
            <Route path="/harvests" element={<HarvestPage />} />
            <Route path="/bloodline" element={<BloodlinePage />} />
            <Route path="/accounts" element={<AccountPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  )
}

export default App
