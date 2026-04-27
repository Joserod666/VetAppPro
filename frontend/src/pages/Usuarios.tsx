import { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../App'

interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  rol: string
  telefono: string
}

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    rol: 'VETERINARIO',
    telefono: ''
  })
  const { user } = useAuth()

  const token = localStorage.getItem('vetapp_access')
  const isAdmin = user?.rol === 'ADMIN'
  const currentUserId = user?.id

  useEffect(() => {
    if (isAdmin) loadUsuarios()
  }, [isAdmin])

  const loadUsuarios = async () => {
    setLoading(true)
    try {
      const res = await axios.get('http://localhost:8000/api/usuarios/', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setUsuarios(res.data.results || res.data)
    } catch {
      alert('Error al cargar')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await axios.post('http://localhost:8000/api/usuarios/register/', form, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
      })
      setShowForm(false)
      setForm({ username: '', email: '', password: '', first_name: '', last_name: '', rol: 'VETERINARIO', telefono: '' })
      loadUsuarios()
    } catch (err: any) {
      alert('Error: ' + JSON.stringify(err.response?.data))
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este usuario?')) return
    if (id === currentUserId) {
      alert('No puedes eliminar tu propia cuenta')
      return
    }
    try {
      await axios.delete(`http://localhost:8000/api/usuarios/${id}/`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      loadUsuarios()
    } catch {
      alert('Error al eliminar')
    }
  }

  if (!isAdmin) {
    return (
      <div className="card">
        <p style={{ color: '#64748b', textAlign: 'center' }}>
          No tienes permiso para ver esta página.
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex flex-between items-center mb-3">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Gestión de Usuarios</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancelar' : 'Nuevo Usuario'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-3">
          <h2 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>Crear Usuario</h2>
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
              <label className="label">Usuario *</label>
              <input className="input" value={form.username} onChange={e => setForm({...form, username: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="label">Email *</label>
              <input className="input" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            </div>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="label">Contraseña *</label>
                <input className="input" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="label">Rol *</label>
                <select className="input" value={form.rol} onChange={e => setForm({...form, rol: e.target.value})}>
                  <option value="PROPIETARIO">Propietario</option>
                  <option value="VETERINARIO">Veterinario</option>
                  <option value="AUXILIAR">Auxiliar</option>
                  <option value="PELUQUERO">Peluquero</option>
                  <option value="ADMIN">Administrador</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="label">Teléfono</label>
              <input className="input" value={form.telefono} onChange={e => setForm({...form, telefono: e.target.value})} />
            </div>
            <button type="submit" className="btn btn-primary">Crear Usuario</button>
          </form>
        </div>
      )}

      <div className="card">
        {loading ? (
          <p style={{ padding: '2rem', textAlign: 'center' }}>Cargando...</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Nombre</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map(u => (
                <tr key={u.id}>
                  <td>{u.username}</td>
                  <td>{u.first_name} {u.last_name}</td>
                  <td>{u.email}</td>
                  <td><span className={`badge badge-${u.rol.toLowerCase()}`}>{u.rol}</span></td>
                  <td>
                    {u.id !== currentUserId && (
                      <button 
                        className="btn btn-sm btn-danger" 
                        onClick={() => handleDelete(u.id)}
                      >
                        Eliminar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}