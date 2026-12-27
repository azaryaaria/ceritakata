import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'

const ProtectedRoute = () => {
  const [state, setState] = useState('checking')     // 'checking' | 'ok' | 'denied'

  useEffect(() => {
    fetch('/api/me')
      .then((res) => setState(res.ok ? 'ok' : 'denied'))
      .catch(() => setState('denied'))
  }, [])

  if (state === 'checking') return <p>Memeriksa sesi…</p>
  return state === 'ok' ? <Outlet /> : <Navigate to="/admin/login" replace />
}

export default ProtectedRoute