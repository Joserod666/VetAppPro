import { useState, useEffect } from 'react'
import api from '../api'
import { useAuth } from '../App'

interface Historia {
  id: number
  canino: number
  canino_nombre: string
  veterinario: number
  veterinario_nombre: string
  fecha: string
  motivo: string
  diagnostico: string
  tratamiento: string
}

export default function HistoriaClinica() {
  const [historias, setHistorias] = useState<Historia[]>([])
  const [caninos, setCaninos] = useState<{id: number, nombre: string}[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ canino: '', motivo: '', diagnostico: '', tratamiento: '' })
  const { user } = useAuth()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const [histRes, caninosRes] = await Promise.all([
      api.get<Historia[]>('/historias/'),
      api.get<{id: number, nombre: string}[]>('/caninos/'),
    ])
    setHistorias(histRes.data.results || histRes.data)
    setCaninos(caninosRes.data.results || caninosRes.data)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.post('/historias/', { ...form, canino: parseInt(form.canino), veterinario: user?.id })
      setShowForm(false)
      setForm({ canino: '', motivo: '', diagnostico: '', tratamiento: '' })
      loadData()
    } catch {
      alert('Error al guardar')
    }
  }

  return (
    <div>
      <div className="flex flex-between items-center mb-3">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Historia Clínica</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancelar' : 'Nuevo Registro'}
        </button>
      </div>

      {showForm && user?.rol === 'VETERINARIO' && (
        <div className="card mb-3">
          <h2 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>Nuevo Registro</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="label">Paciente</label>
              <select className="input" value={form.canino} onChange={e => setForm({ ...form, canino: e.target.value })} required>
                <option value="">Seleccionar</option>
                {caninos.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="label">Motivo de Consulta</label>
              <textarea className="input" rows={2} value={form.motivo} onChange={e => setForm({ ...form, motivo: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="label">Diagnóstico</label>
              <textarea className="input" rows={2} value={form.diagnostico} onChange={e => setForm({ ...form, diagnostico: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="label">Tratamiento</label>
              <textarea className="input" rows={2} value={form.tratamiento} onChange={e => setForm({ ...form, tratamiento: e.target.value })} required />
            </div>
            <button type="submit" className="btn btn-primary">Guardar Registro</button>
          </form>
        </div>
      )}

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Paciente</th>
              <th>Motivo</th>
              <th>Diagnóstico</th>
              <th>Veterinario</th>
            </tr>
          </thead>
          <tbody>
            {historias.map(h => (
              <tr key={h.id}>
                <td>{new Date(h.fecha).toLocaleDateString()}</td>
                <td>{h.canino_nombre}</td>
                <td>{h.motivo.substring(0, 50)}...</td>
                <td>{h.diagnostico.substring(0, 50)}...</td>
                <td>{h.veterinario_nombre}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}