import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import logo from '../../assets/Logo.png'
import '../../Login.css'

const LoginCms = () => {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, password: form.password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.message || data.error || 'Gagal login, status ' + res.status)

      navigate('/admin/dashboard/semua', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login_page">
      <section className="login_card">
        <header className="login_header">
          <img className="login_logo" src={logo} alt="CeritaKata" />
          <h1>Admin Login</h1>
          <p>Masuk untuk mengelola cerita dan kosakata.</p>
        </header>

        <form className="login_form" onSubmit={handleSubmit}>
          <div className="login_field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" autoComplete="username"
              value={form.email} onChange={handleChange} required />
          </div>

          <div className="login_field">
            <label htmlFor="password">Password</label>
            <div className="login_passwordWrap">
              <input id="password" name="password" type={showPass ? 'text' : 'password'}
                autoComplete="current-password" value={form.password} onChange={handleChange} required />
              <button type="button" className="login_toggle"
                onClick={() => setShowPass((s) => !s)} aria-pressed={showPass}>
                {showPass ? 'Sembunyikan' : 'Tampilkan'}
              </button>
            </div>
          </div>

          {error && <p className="login_error" role="alert">{error}</p>}

          <button type="submit" className="login_submit" disabled={loading}>
            {loading ? 'Memproses…' : 'Masuk'}
          </button>
        </form>

        <a className="login_back" href="/">← Kembali ke situs</a>
      </section>
    </main>
  )
}

export default LoginCms