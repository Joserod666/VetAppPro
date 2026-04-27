import { useState, useEffect } from 'react'
import { useAuth } from '../App'
import api from '../api'

interface Servicio {
  id: number
  nombre: string
  categoria: string
  precio: string
  descripcion: string
}

interface Canino {
  id: number
  nombre: string
}

interface Cita {
  id: number
  canino: number
  servicio: number
  fecha: string
  hora: string
  estado: string
}

const CATEGORIAS: Record<string, string> = {
  SALUD: 'Salud',
  ESTETICA: 'Estética',
  NUTRICION: 'Nutrición',
  GUARDERIA: 'Guardería',
  HOTEL: 'Hotel',
  FUNERARIOS: 'Servicios Funerarios',
}

export default function MisServicios() {
  const { user } = useAuth()
  const [servicios, setServicios] = useState<Servicio[]>([])
  const [caninos, setCaninos] = useState<Canino[]>([])
  const [categoriaActiva, setCategoriaActiva] = useState('SALUD')
  const [showBook, setShowBook] = useState(false)
  const [selectedServicio, setSelectedServicio] = useState<Servicio | null>(null)
  const [form, setForm] = useState({ canino: '', fecha: '', hora: '' })
  const [misCitas, setMisCitas] = useState<Cita[]>([])
  const [tab, setTab] = useState<'servicios' | 'compras'>('servicios')

  const token = localStorage.getItem('vetapp_access')
  const isOwner = user?.rol === 'PROPIETARIO'

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const headers = { Authorization: `Bearer ${token}` }
    const [servRes, caninosRes] = await Promise.all([
      api.get<Servicio[]>('/servicios/', { headers }),
      api.get<Canino[]>('/caninos/', { headers }),
    ])
    setServicios(servRes.data.results || servRes.data)
    setCaninos(caninosRes.data.results || caninosRes.data)

    if (isOwner) {
      const citasRes = await api.get<Cita[]>('/citas/', { headers })
      setMisCitas(citasRes.data.results || citasRes.data)
    }
  }

  const serviciosPorCategoria = servicios.filter(s => s.categoria === categoriaActiva)

  const openBooking = (servicio: Servicio) => {
    setSelectedServicio(servicio)
    setForm({ canino: '', fecha: '', hora: '' })
    setShowBook(true)
  }

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedServicio) return

    try {
      await api.post('/citas/', {
        canino: parseInt(form.canino),
        servicio: selectedServicio.id,
        fecha: form.fecha,
        hora: form.hora,
        notas: `Solicitud de ${selectedServicio.nombre}`,
      }, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
      })
      alert('Servicio solicitado exitosamente')
      setShowBook(false)
      loadData()
    } catch {
      alert('Error al solicitar servicio')
    }
  }

  const horasDisponibles = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00']

  const getBadgeColor = (categoria: string) => {
    const colors: Record<string, string> = {
      SALUD: '#dbeafe',
      ESTETICA: '#fce7f3',
      NUTRICION: '#d1fae5',
      GUARDERIA: '#fef3c7',
      HOTEL: '#e0e7ff',
      FUNERARIOS: '#f3f4f6',
    }
    return colors[categoria] || '#f3f4f6'
  }

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>
        {isOwner ? 'Servicios Disponibles' : 'Gestión de Servicios'}
      </h1>

      {isOwner && (
        <div className="flex gap-2 mb-3">
          <button
            className={`btn ${tab === 'servicios' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('servicios')}
          >
            Servicios
          </button>
          <button
            className={`btn ${tab === 'compras' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab('compras')}
          >
            Mis Solicitudes
          </button>
        </div>
      )}

      {tab === 'servicios' && (
        <>
          <div className="flex gap-2 mb-3" style={{ flexWrap: 'wrap' }}>
            {Object.entries(CATEGORIAS).map(([key, label]) => (
              <button
                key={key}
                className={`btn ${categoriaActiva === key ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setCategoriaActiva(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-3">
            {serviciosPorCategoria.map(servicio => (
              <div key={servicio.id} className="card" style={{ background: getBadgeColor(servicio.categoria) }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.5rem' }}>{servicio.nombre}</h3>
                <p style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '1rem' }}>{servicio.descripcion || 'Sin descripción'}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.25rem', fontWeight: 700 }}>${parseFloat(servicio.precio).toLocaleString('es-CO')}</span>
                  {isOwner && (
                    <button className="btn btn-sm btn-primary" onClick={() => openBooking(servicio)}>
                      Solicitar
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {serviciosPorCategoria.length === 0 && (
            <div className="card">
              <p style={{ textAlign: 'center', color: '#64748b' }}>No hay servicios en esta categoría</p>
            </div>
          )}
        </>
      )}

      {tab === 'compras' && (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Hora</th>
                <th>Servicio</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {misCitas.map(cita => (
                <tr key={cita.id}>
                  <td>{cita.fecha}</td>
                  <td>{cita.hora}</td>
                  <td>Solicitud #{cita.id}</td>
                  <td><span className={`badge badge-${cita.estado.toLowerCase()}`}>{cita.estado}</span></td>
                </tr>
              ))}
              {misCitas.length === 0 && (
                <tr><td colSpan={4} style={{ textAlign: 'center', color: '#64748b' }}>No hay solicitudes</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {showBook && selectedServicio && (
        <div className="modal-overlay" onClick={() => setShowBook(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>
              Solicitar: {selectedServicio.nombre}
            </h2>
            <p style={{ marginBottom: '1rem', color: '#64748b' }}>
              Precio: ${parseFloat(selectedServicio.precio).toLocaleString('es-CO')}
            </p>
            <form onSubmit={handleBooking}>
              <div className="form-group">
                <label className="label">Mascota *</label>
                <select className="input" value={form.canino} onChange={e => setForm({...form, canino: e.target.value})} required>
                  <option value="">Seleccionar mascota</option>
                  {caninos.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
              </div>
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="label">Fecha *</label>
                  <input className="input" type="date" value={form.fecha} onChange={e => setForm({...form, fecha: e.target.value})} required min={new Date().toISOString().split('T')[0]} />
                </div>
                <div className="form-group">
                  <label className="label">Hora *</label>
                  <select className="input" value={form.hora} onChange={e => setForm({...form, hora: e.target.value})} required>
                    <option value="">Seleccionar hora</option>
                    {horasDisponibles.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex flex-between" style={{ marginTop: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowBook(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Confirmar Solicitud</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}