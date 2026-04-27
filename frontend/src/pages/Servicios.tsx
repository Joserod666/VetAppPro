import { useState, useEffect } from 'react'
import api from '../api'

interface Servicio {
  id: number
  nombre: string
  categoria: string
  precio: number
  descripcion: string
  activo: boolean
}

export default function Servicios() {
  const [servicios, setServicios] = useState<Servicio[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ nombre: '', categoria: 'SALUD', precio: '', descripcion: '' })

  useEffect(() => {
    loadServicios()
  }, [])

  const loadServicios = async () => {
    const res = await api.get<Servicio[]>('/servicios/')
    setServicios(res.data.results || res.data)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post('/servicios/', { ...form, precio: parseFloat(form.precio) })
      setShowForm(false)
      setForm({ nombre: '', categoria: 'SALUD', precio: '', descripcion: '' })
      loadServicios()
    } catch {
      alert('Error al crear servicio')
    }
  }

  const getbadge = (cat: string) => {
    const cats: Record<string, string> = {
      SALUD: 'badge-confirmed',
      ESTETICA: 'badge-pending',
      NUTRICION: 'badge-completed',
      GUARDERIA: 'badge-confirmed',
      HOTEL: 'badge-cancelled',
    }
    return `badge ${cats[cat] || ''}`
  }

  return (
    <div>
      <div className="flex flex-between items-center mb-3">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Servicios</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancelar' : 'Nuevo Servicio'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-3">
          <h2 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>Nuevo Servicio</h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="label">Nombre</label>
                <input className="input" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="label">Categoría</label>
                <select className="input" value={form.categoria} onChange={e => setForm({ ...form, categoria: e.target.value })}>
                  <option value="SALUD">Salud</option>
                  <option value="ESTETICA">Estética</option>
                  <option value="NUTRICION">Nutrición</option>
                  <option value="GUARDERIA">Guardería</option>
                  <option value="HOTEL">Hotel</option>
                  <option value="FUNERARIOS">Servicios Funerarios</option>
                </select>
              </div>
              <div className="form-group">
                <label className="label">Precio</label>
                <input className="input" type="number" step="0.01" value={form.precio} onChange={e => setForm({ ...form, precio: e.target.value })} required />
              </div>
            </div>
            <div className="form-group">
              <label className="label">Descripción</label>
              <textarea className="input" rows={2} value={form.descripcion} onChange={e => setForm({ ...form, descripcion: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary">Guardar</button>
          </form>
        </div>
      )}

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {servicios.map(s => (
              <tr key={s.id}>
                <td>{s.nombre}</td>
                <td><span className={getbadge(s.categoria)}>{s.categoria}</span></td>
                <td>${s.precio}</td>
                <td>{s.activo ? 'Activo' : 'Inactivo'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}