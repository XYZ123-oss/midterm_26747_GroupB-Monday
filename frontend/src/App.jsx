import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Projects from './pages/Projects'
import Tasks from './pages/Tasks'
import Users from './pages/Users'
import Companies from './pages/Companies'
import TimeLogs from './pages/TimeLogs'
import Reports from './pages/Reports'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import Verify2FA from './pages/Verify2FA'
import Settings from './pages/Settings'
import ResetPassword from './pages/ResetPassword'
import SearchResults from './pages/SearchResults'
import Locations from './pages/Locations'
import GlobalSearch from './components/GlobalSearch'

function App() {
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user')
      return savedUser ? JSON.parse(savedUser) : null
    } catch (e) {
      console.error('Failed to initialize user from localStorage', e)
      return null
    }
  })

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setIsSearchOpen(true)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const ProtectedRoute = ({ children }) => {
    // Check both state and localStorage to be sure
    const currentUser = user || JSON.parse(localStorage.getItem('user') || 'null')

    if (!currentUser) {
      console.warn('ProtectedRoute: No user found, redirecting to login')
      return <Navigate to="/login" replace />
    }

    return (
      <Layout onSearchClick={() => setIsSearchOpen(true)}>
        {children}
      </Layout>
    )
  }

  return (
    <Router>
      <div className="app-container">
        <Routes>
          <Route path="/login" element={
            user ? <Navigate to="/" replace /> : <Login onLogin={(u) => setUser(u)} />
          } />
          <Route path="/signup" element={
            user ? <Navigate to="/" replace /> : <Signup />
          } />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-2fa" element={<Verify2FA onVerified={(u) => setUser(u)} />} />

          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/projects" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
          <Route path="/tasks" element={<ProtectedRoute><Tasks /></ProtectedRoute>} />
          <Route path="/users" element={<ProtectedRoute><Users /></ProtectedRoute>} />
          <Route path="/companies" element={<ProtectedRoute><Companies /></ProtectedRoute>} />
          <Route path="/time-logs" element={<ProtectedRoute><TimeLogs /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="/search" element={<ProtectedRoute><SearchResults /></ProtectedRoute>} />
          <Route path="/locations" element={<ProtectedRoute><Locations /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        {isSearchOpen && <GlobalSearch onClose={() => setIsSearchOpen(false)} />}
      </div>
    </Router>
  )
}

export default App
