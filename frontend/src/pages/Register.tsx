import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function Register() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
    telefono: '',
    direccion: '',
    rol: 'PROPIETARIO'
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (form.password !== form.password_confirm) {
      setError('Las contraseñas no coinciden')
      return
    }
    
    setLoading(true)
    try {
      await axios.post('http://localhost:8000/api/usuarios/register/', {
        username: form.username,
        email: form.email,
        password: form.password,
        first_name: form.first_name,
        last_name: form.last_name,
        telefono: form.telefono,
        direccion: form.direccion,
        rol: form.rol
      })
      alert('¡Registro exitoso! Ahora puedes iniciar sesión.')
      navigate('/login')
    } catch (err: any) {
      const errors = err.response?.data
      if (errors) {
        const msg = Object.values(errors).flat().join(', ')
        setError(msg)
      } else {
        setError('Error al registrar')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', padding: '2rem' }}>
      <div className="card" style={{ width: '100%', maxWidth: 500 }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem', textAlign: 'center' }}>Crear Cuenta</h1>
        <p style={{ color: '#64748b', marginBottom: '1.5rem', textAlign: 'center' }}>Regístrate para usar VetApp Pro</p>
        
        <form onSubmit={handleSubmit}>
          <div className="grid grid-2">
            <div className="form-group">
              <label className="label">Nombre</label>
              <input className="input" value={form.first_name} onChange={e => setForm({...form, first_name: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="label">Apellido</label>
              <input className="input" value={form.last_name} onChange={e => setForm({...form, last_name: e.target.value})} required />
            </div>
          </div>

          <div className="form-group">
            <label className="label">Usuario</label>
            <input className="input" value={form.username} onChange={e => setForm({...form, username: e.target.value})} required />
          </div>

          <div className="form-group">
            <label className="label">Email</label>
            <input className="input" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
          </div>

          <div className="form-group">
            <label className="label">Teléfono</label>
            <input className="input" value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value})} placeholder="555-123-4567" />
          </div>

          <div className="form-group">
            <label className="label">Dirección</label>
            <textarea className="input" value={form.direccion} onChange={e => setForm({...form, direccion: e.target.value})} rows={2} />
          </div>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="label">Contraseña</label>
              <input className="input" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="label">Confirmar Contraseña</label>
              <input className="input" type="password" value={form.password_confirm} onChange={e => setForm({...form, password_confirm: e.target.value})} required />
            </div>
          </div>

          {error && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginBottom: '1rem' }}>{error}</p>}
          
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Registrando...' : 'Crear Cuenta'}
          </button>
        </form>
        
        <p style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#64748b', textAlign: 'center' }}>
          ¿Ya tienes cuenta? <a href="/login" style={{ color: '#2563eb' }}>Inicia sesión</a>
        </p>
      </div>
    </div>
  )
}