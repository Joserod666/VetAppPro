import { useState } from 'react'
import axios from 'axios'
import { useAuth } from '../App'

export default function Perfil() {
  const { user, login } = useAuth()
  const [loading, setLoading] = useState(false)
  const [editando, setEditando] = useState(false)
  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    telefono: '',
    direccion: ''
  })

  const token = localStorage.getItem('vetapp_access')

  const handleSave = async () => {
    setLoading(true)
    try {
      const res = await axios.patch(`http://localhost:8000/api/usuarios/${user?.id}/`, form, {
        headers: { Authorization: `Bearer ${token}` }
      })
      login({ ...user!, ...res.data })
      setEditando(false)
      alert('Datos actualizados')
    } catch {
      alert('Error al actualizar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 600 }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>Mi Perfil</h1>
      
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.125rem' }}>Datos Personales</h2>
          <button className="btn btn-secondary btn-sm" onClick={() => editando ? handleSave() : setEditando(true)}>
            {editando ? (loading ? 'Guardando...' : 'Guardar') : 'Editar'}
          </button>
        </div>

        {editando ? (
          <div className="grid grid-2">
            <div className="form-group">
              <label className="label">Nombre</label>
              <input className="input" value={form.first_name} onChange={e => setForm({...form, first_name: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="label">Apellido</label>
              <input className="input" value={form.last_name} onChange={e => setForm({...form, last_name: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="label">Email</label>
              <input className="input" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="label">Teléfono</label>
              <input className="input" value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value})} />
            </div>
          </div>
        ) : (
          <div style={{ color: '#64748b' }}>
            <p><strong>Nombre:</strong> {user?.first_name} {user?.last_name}</p>
            <p><strong>Usuario:</strong> {user?.username}</p>
            <p><strong>Email:</strong> {user?.email}</p>
            <p><strong>Rol:</strong> {user?.rol}</p>
          </div>
        )}

        {editando && (
          <div className="form-group mt-2">
            <label className="label">Dirección</label>
            <textarea className="input" value={form.direccion} onChange={e => setForm({...form, direccion: e.target.value})} rows={2} />
          </div>
        )}
      </div>

      <div className="card mt-3">
        <h2 style={{ fontSize: '1.125rem', marginBottom: '1rem' }}>Seguridad</h2>
        <button className="btn btn-secondary">Cambiar Contraseña</button>
      </div>
    </div>
  )
}