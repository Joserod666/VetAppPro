import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../App'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    
    try {
      const tokenRes = await axios.post('http://localhost:8000/api/token/', { username, password })
      const { access, refresh } = tokenRes.data
      localStorage.setItem('vetapp_access', access)
      localStorage.setItem('vetapp_refresh', refresh)

      const userRes = await axios.get('http://localhost:8000/api/usuarios/me/', {
        headers: { Authorization: `Bearer ${access}` }
      })
      
      login(userRes.data)
      navigate('/')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Usuario o contraseña incorrectos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
      <div className="card" style={{ width: '100%', maxWidth: 400 }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem', textAlign: 'center' }}>VetApp Pro</h1>
        <p style={{ color: '#64748b', marginBottom: '1.5rem', textAlign: 'center' }}>Inicia sesión para continuar</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="label">Usuario</label>
            <input className="input" type="text" value={username} onChange={e => setUsername(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="label">Contraseña</label>
            <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          {error && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginBottom: '1rem' }}>{error}</p>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Cargando...' : 'Iniciar Sesión'}
          </button>
        </form>
        <p style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#64748b', textAlign: 'center' }}>
          ¿No tienes cuenta? <a href="/register" style={{ color: '#2563eb' }}>Regístrate</a>
        </p>
      </div>
    </div>
  )
}