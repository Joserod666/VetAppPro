import { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../App'

interface Cita {
  id: number
  canino: number
  canino_nombre: string
  servicio: number
  servicio_nombre: string
  profesional: number | null
  profesional_nombre: string | null
  fecha: string
  hora: string
  estado: string
  notas: string
}

interface Canino {
  id: number
  nombre: string
}

interface Servicio {
  id: number
  nombre: string
  categoria: string
}

interface User {
  id: number
  first_name: string
  last_name: string
  rol: string
}

interface Receta {
  medicamentos: string
  dosis: string
  frecuencia: string
  duracion: string
  instrucciones: string
}

export default function Citas() {
  const [citas, setCitas] = useState<Cita[]>([])
  const [caninos, setCaninos] = useState<Canino[]>([])
  const [servicios, setServicios] = useState<Servicio[]>([])
  const [profesionales, setProfesionales] = useState<User[]>([])
  const [showForm, setShowForm] = useState(false)
  const [showCompletarModal, setShowCompletarModal] = useState(false)
  const [selectedCita, setSelectedCita] = useState<Cita | null>(null)
  const [form, setForm] = useState({ canino: '', servicio: '', profesional: '', fecha: '', hora: '', notas: '' })
  const { user } = useAuth()

  const [completarForm, setCompletarForm] = useState({
    diagnostico: '',
    tratamiento: '',
    observaciones: '',
    recomendaciones: '',
    recetas: [{ medicamentos: '', dosis: '', frecuencia: '', duracion: '', instrucciones: '' }] as Receta[]
  })

  const token = localStorage.getItem('vetapp_access')
  const isProfessional = ['VETERINARIO', 'ADMIN', 'AUXILIAR', 'PELUQUERO'].includes(user?.rol || '')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const headers = { Authorization: `Bearer ${token}` }
    const [citasRes, caninosRes, serviciosRes] = await Promise.all([
      axios.get('http://localhost:8000/api/citas/', { headers }),
      axios.get('http://localhost:8000/api/caninos/', { headers }),
      axios.get('http://localhost:8000/api/servicios/', { headers }),
    ])
    setCitas(citasRes.data.results || citasRes.data)
    setCaninos(caninosRes.data.results || caninosRes.data)
    setServicios(serviciosRes.data.results || serviciosRes.data)

    if (isProfessional) {
      const profRes = await axios.get('http://localhost:8000/api/usuarios/', { headers })
      const allUsers = profRes.data.results || profRes.data
      setProfesionales(allUsers.filter((u: User) => ['VETERINARIO', 'AUXILIAR', 'PELUQUERO'].includes(u.rol)))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const data: any = {
      canino: parseInt(form.canino),
      servicio: parseInt(form.servicio),
      fecha: form.fecha,
      hora: form.hora,
      notas: form.notas
    }
    if (form.profesional) {
      data.profesional = parseInt(form.profesional)
    }
    try {
      await axios.post('http://localhost:8000/api/citas/', data, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
      })
      setShowForm(false)
      setForm({ canino: '', servicio: '', profesional: '', fecha: '', hora: '', notas: '' })
      loadData()
    } catch {
      alert('Error al crear cita')
    }
  }

  const assignProfessional = async (citaId: number, profesionalId: number) => {
    try {
      await axios.patch(`http://localhost:8000/api/citas/${citaId}/`,
        { profesional: profesionalId },
        { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
      )
      loadData()
    } catch {
      alert('Error al asignar')
    }
  }

  const handleConfirm = async (id: number) => {
    await axios.post(`http://localhost:8000/api/citas/${id}/confirmar/`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    })
    loadData()
  }

  const handleCancel = async (id: number) => {
    await axios.post(`http://localhost:8000/api/citas/${id}/cancelar/`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    })
    loadData()
  }

  const openCompletarModal = (cita: Cita) => {
    setSelectedCita(cita)
    setCompletarForm({
      diagnostico: '',
      tratamiento: cita.servicio_nombre,
      observaciones: '',
      recomendaciones: '',
      recetas: [{ medicamentos: '', dosis: '', frecuencia: '', duracion: '', instrucciones: '' }]
    })
    setShowCompletarModal(true)
  }

  const addReceta = () => {
    setCompletarForm({
      ...completarForm,
      recetas: [...completarForm.recetas, { medicamentos: '', dosis: '', frecuencia: '', duracion: '', instrucciones: '' }]
    })
  }

  const removeReceta = (index: number) => {
    const newRecetas = completarForm.recetas.filter((_, i) => i !== index)
    setCompletarForm({ ...completarForm, recetas: newRecetas })
  }

  const updateReceta = (index: number, field: keyof Receta, value: string) => {
    const newRecetas = [...completarForm.recetas]
    newRecetas[index][field] = value
    setCompletarForm({ ...completarForm, recetas: newRecetas })
  }

  const handleCompletar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedCita) return

    try {
      const res = await axios.post(`http://localhost:8000/api/citas/${selectedCita.id}/completar/`, completarForm, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
      })
      alert(`Cita completada!\nFactura ID: ${res.data.factura_id}\nMonto: $${res.data.monto}`)
      setShowCompletarModal(false)
      loadData()
    } catch (err: any) {
      alert('Error: ' + (err.response?.data?.error || 'Error al completar cita'))
    }
  }

  return (
    <div>
      <div className="flex flex-between items-center mb-3">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{isProfessional ? 'Citas' : 'Mis Citas'}</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancelar' : 'Nueva Cita'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-3">
          <h2 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>Nueva Cita</h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="label">Mascota *</label>
                <select className="input" value={form.canino} onChange={e => setForm({...form, canino: e.target.value})} required>
                  <option value="">Seleccionar</option>
                  {caninos.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="label">Servicio *</label>
                <select className="input" value={form.servicio} onChange={e => setForm({...form, servicio: e.target.value})} required>
                  <option value="">Seleccionar</option>
                  {servicios.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="label">Fecha *</label>
                <input className="input" type="date" value={form.fecha} onChange={e => setForm({...form, fecha: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="label">Hora *</label>
                <input className="input" type="time" value={form.hora} onChange={e => setForm({...form, hora: e.target.value})} required />
              </div>
            </div>
            {isProfessional && profesionales.length > 0 && (
              <div className="form-group">
                <label className="label">Asignar Profesional (opcional)</label>
                <select className="input" value={form.profesional} onChange={e => setForm({...form, profesional: e.target.value})}>
                  <option value="">Sin asignar</option>
                  {profesionales.map(p => <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>)}
                </select>
              </div>
            )}
            <div className="form-group">
              <label className="label">Notas</label>
              <textarea className="input" rows={2} value={form.notas} onChange={e => setForm({...form, notas: e.target.value})} />
            </div>
            <button type="submit" className="btn btn-primary">Guardar Cita</button>
          </form>
        </div>
      )}

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Hora</th>
              <th>Mascota</th>
              <th>Servicio</th>
              <th>Profesional</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {citas.map(cita => (
              <tr key={cita.id}>
                <td>{cita.fecha}</td>
                <td>{cita.hora}</td>
                <td>{cita.canino_nombre}</td>
                <td>{cita.servicio_nombre}</td>
                <td>{cita.profesional_nombre || '-'}</td>
                <td><span className={`badge badge-${cita.estado.toLowerCase()}`}>{cita.estado}</span></td>
                <td>
                  {cita.estado === 'PENDIENTE' && (
                    <>
                      {isProfessional && (
                        <select
                          className="input"
                          style={{ width: 'auto', marginRight: '0.5rem' }}
                          onChange={(e) => assignProfessional(cita.id, parseInt(e.target.value))}
                        >
                          <option value="">Asignar</option>
                          {profesionales.map(p => <option key={p.id} value={p.id}>{p.first_name}</option>)}
                        </select>
                      )}
                      <button className="btn btn-sm btn-primary" style={{ marginRight: '0.5rem' }} onClick={() => handleConfirm(cita.id)}>Confirmar</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleCancel(cita.id)}>Cancelar</button>
                    </>
                  )}
                  {isProfessional && cita.estado === 'CONFIRMADA' && (
                    <button className="btn btn-sm btn-success" onClick={() => openCompletarModal(cita)}>
                      Completar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showCompletarModal && selectedCita && (
        <div className="modal-overlay" onClick={() => setShowCompletarModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>
              Completar Cita - {selectedCita.canino_nombre}
            </h2>
            <form onSubmit={handleCompletar}>
              <div className="form-group">
                <label className="label">Diagnóstico *</label>
                <textarea className="input" rows={2} value={completarForm.diagnostico}
                  onChange={e => setCompletarForm({...completarForm, diagnostico: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="label">Tratamiento</label>
                <textarea className="input" rows={2} value={completarForm.tratamiento}
                  onChange={e => setCompletarForm({...completarForm, tratamiento: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="label">Observaciones de la cita</label>
                <textarea className="input" rows={2} value={completarForm.observaciones}
                  onChange={e => setCompletarForm({...completarForm, observaciones: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="label">Recomendaciones</label>
                <textarea className="input" rows={2} value={completarForm.recomendaciones}
                  onChange={e => setCompletarForm({...completarForm, recomendaciones: e.target.value})} />
              </div>

              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '1rem', marginTop: '1rem' }}>
                <div className="flex flex-between items-center mb-2">
                  <label className="label" style={{ margin: 0 }}>Recetas Médicas</label>
                  <button type="button" className="btn btn-sm btn-secondary" onClick={addReceta}>+ Agregar Receta</button>
                </div>
                {completarForm.recetas.map((receta, index) => (
                  <div key={index} style={{ background: '#f8fafc', padding: '1rem', marginBottom: '0.5rem', borderRadius: '8px' }}>
                    <div className="flex flex-between" style={{ marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 500 }}>Receta #{index + 1}</span>
                      {completarForm.recetas.length > 1 && (
                        <button type="button" className="btn btn-sm btn-danger" onClick={() => removeReceta(index)}>Eliminar</button>
                      )}
                    </div>
                    <div className="grid grid-2">
                      <div className="form-group">
                        <label className="label">Medicamento</label>
                        <input className="input" value={receta.medicamentos}
                          onChange={e => updateReceta(index, 'medicamentos', e.target.value)} />
                      </div>
                      <div className="form-group">
                        <label className="label">Dosis</label>
                        <input className="input" value={receta.dosis}
                          onChange={e => updateReceta(index, 'dosis', e.target.value)} placeholder="ej: 1 tableta" />
                      </div>
                      <div className="form-group">
                        <label className="label">Frecuencia</label>
                        <input className="input" value={receta.frecuencia}
                          onChange={e => updateReceta(index, 'frecuencia', e.target.value)} placeholder="ej: cada 8 horas" />
                      </div>
                      <div className="form-group">
                        <label className="label">Duración</label>
                        <input className="input" value={receta.duracion}
                          onChange={e => updateReceta(index, 'duracion', e.target.value)} placeholder="ej: 7 días" />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="label">Instrucciones adicionales</label>
                      <input className="input" value={receta.instrucciones}
                        onChange={e => updateReceta(index, 'instrucciones', e.target.value)} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-between" style={{ marginTop: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowCompletarModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Guardar y Generar Factura</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}