import { useState, useRef, useEffect } from 'react'
import axios from 'axios'

interface Canino {
  id: number
  nombre: string
  raza: string
  edad: number
  chip: string
  foto_url: string
  propietario: number
}

export default function Caninos() {
  const [caninos, setCaninos] = useState<Canino[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ 
    nombre: '', 
    raza: '', 
    edad: '', 
    chip: '',
    foto_url: ''
  })
  const [preview, setPreview] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const token = localStorage.getItem('vetapp_access')

  useEffect(() => {
    loadCaninos()
  }, [])

  const loadCaninos = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await axios.get('http://localhost:8000/api/caninos/', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setCaninos(res.data.results || res.data)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Error al cargar')
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const base64 = reader.result as string
        setPreview(base64)
        setForm({ ...form, foto_url: base64 })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const data = {
        nombre: form.nombre,
        raza: form.raza,
        edad: parseInt(form.edad),
        chip: form.chip || null,
        foto_url: form.foto_url || null
      }
      
      await axios.post('http://localhost:8000/api/caninos/', data, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      
      setShowForm(false)
      setForm({ nombre: '', raza: '', edad: '', chip: '', foto_url: '' })
      setPreview('')
      loadCaninos()
    } catch (err: any) {
      console.error('Error:', err.response?.data)
      alert('Error al registrar: ' + JSON.stringify(err.response?.data))
    }
  }

  if (loading) return <div style={{ padding: '2rem' }}>Cargando...</div>
  if (error) return <div style={{ padding: '2rem', color: '#ef4444' }}>Error: {error}</div>

  return (
    <div>
      <div className="flex flex-between items-center mb-3">
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Mis Caninos</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancelar' : 'Nuevo Canino'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-3">
          <h2 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>Registrar Nuevo Canino</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', alignItems: 'flex-start' }}>
              <div 
                style={{ 
                  width: 100, 
                  height: 100, 
                  border: '2px dashed #e2e8f0', 
                  borderRadius: 8, 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  cursor: 'pointer',
                  background: preview ? `url(${preview}) center/cover` : '#f8fafc',
                  flexShrink: 0
                }} 
                onClick={() => fileInputRef.current?.click()}
              >
                {preview ? null : <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>Foto</span>}
              </div>
              <input 
                ref={fileInputRef}
                type="file" 
                accept="image/*" 
                style={{ display: 'none' }} 
                onChange={handleFileChange}
              />
              <div style={{ flex: 1 }}>
                <div className="form-group">
                  <label className="label">Nombre *</label>
                  <input className="input" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label className="label">Raza *</label>
                  <input className="input" value={form.raza} onChange={e => setForm({...form, raza: e.target.value})} required />
                </div>
              </div>
            </div>

            <div className="grid grid-2">
              <div className="form-group">
                <label className="label">Edad (años) *</label>
                <input className="input" type="number" min="0" max="30" value={form.edad} onChange={e => setForm({...form, edad: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="label">Chip (opcional)</label>
                <input className="input" value={form.chip} onChange={e => setForm({...form, chip: e.target.value})} placeholder="Código chip" />
              </div>
            </div>

            <button type="submit" className="btn btn-primary mt-2">Guardar</button>
          </form>
        </div>
      )}

      <div className="card">
        {caninos.length === 0 ? (
          <p style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>No tienes caninos registrados</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
            {caninos.map(c => (
              <div key={c.id} style={{ border: '1px solid #e2e8f0', borderRadius: 8, padding: '1rem', textAlign: 'center', background: 'white' }}>
                <div 
                  style={{ 
                    width: 80, 
                    height: 80, 
                    borderRadius: '50%', 
                    background: c.foto_url ? `url(${c.foto_url}) center/cover` : '#e2e8f0',
                    margin: '0 auto 0.75rem'
                  }} 
                />
                <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.25rem' }}>{c.nombre}</h3>
                <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '0.25rem' }}>{c.raza}</p>
                <p style={{ color: '#64748b', fontSize: '0.75rem' }}>{c.edad} años</p>
                {c.chip && <p style={{ color: '#94a3b8', fontSize: '0.7rem' }}>Chip: {c.chip}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}