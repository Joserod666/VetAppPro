import { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../App'

interface Stats {
  total_caninos: number
  total_citas: number
  citas_hoy: number
  citas_semana: number
  facturas_pendientes: number
  facturas_pagadas: number
  atenciones_semana: number
}

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  const token = localStorage.getItem('vetapp_access')

  useEffect(() => {
    loadStats()
  }, [user])

  const loadStats = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/usuarios/stats/', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setStats(res.data)
    } catch {
      setStats({ total_caninos: 0, total_citas: 0, citas_hoy: 0, citas_semana: 0, facturas_pendientes: 0, facturas_pagadas: 0, atenciones_semana: 0 })
    } finally {
      setLoading(false)
    }
  }

  const isVeterinario = user?.rol === 'VETERINARIO' || user?.rol === 'ADMIN'

  const cards = isVeterinario
    ? [
        { title: 'Total Pacientes', value: stats?.total_caninos || 0, color: '#2563eb' },
        { title: 'Citas Hoy', value: stats?.citas_hoy || 0, color: '#22c55e' },
        { title: 'Citas Semana', value: stats?.citas_semana || 0, color: '#06b6d4' },
        { title: 'Atenciones Semana', value: stats?.atenciones_semana || 0, color: '#8b5cf6' },
        { title: 'Facturas Pendientes', value: stats?.facturas_pendientes || 0, color: '#f59e0b' },
        { title: 'Facturas Pagadas', value: stats?.facturas_pagadas || 0, color: '#10b981' },
      ]
    : [
        { title: 'Mis Caninos', value: stats?.total_caninos || 0, color: '#2563eb' },
        { title: 'Mis Citas', value: stats?.total_citas || 0, color: '#22c55e' },
        { title: 'Pendientes', value: stats?.facturas_pendientes || 0, color: '#f59e0b' },
      ]

  const roleMessages: Record<string, string> = {
    PROPIETARIO: '¡Bienvenido! Aquí puedes gestionar las citas y servicios de tu(s) compañero(s).',
    VETERINARIO: '¡Bienvenido Doctor! Gestiona las historias clínicas de tus pacientes.',
    AUXILIAR: '¡Bienvenido! Ayuda en la gestión de citas y atención.',
    ADMIN: '¡Bienvenido Administrador! Gestiona usuarios y servicios del sistema.',
  }

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>
        Dashboard - {user?.first_name} {user?.last_name}
      </h1>
      
      <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
        {user?.rol && roleMessages[user.rol]}
      </p>

      <div className="grid grid-3">
        {cards.map(card => (
          <div key={card.title} className="card">
            <p style={{ color: '#64748b', fontSize: '0.875rem' }}>{card.title}</p>
            <p style={{ fontSize: '2rem', fontWeight: 700, color: card.color }}>{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-2 mt-3">
        <div className="card">
          <h2 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>Accesos Rápidos</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {isVeterinario ? (
              <>
                <button className="btn btn-secondary" onClick={() => window.location.href = '/historia'}>Nueva Historia Clínica</button>
                <button className="btn btn-secondary" onClick={() => window.location.href = '/citas'}>Ver Citas</button>
                <button className="btn btn-secondary" onClick={() => window.location.href = '/caninos'}>Ver Pacientes</button>
              </>
            ) : (
              <>
                <button className="btn btn-secondary" onClick={() => window.location.href = '/citas'}>Nueva Cita</button>
                <button className="btn btn-secondary" onClick={() => window.location.href = '/caninos'}>Mis Perris</button>
                <button className="btn btn-secondary" onClick={() => window.location.href = '/facturas'}>Mis Pagos</button>
              </>
            )}
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem' }}>Información</h2>
          <p style={{ color: '#64748b' }}>
            <strong>Usuario:</strong> {user?.username}<br />
            <strong>Email:</strong> {user?.email}<br />
            <strong>Rol:</strong> {user?.rol}
          </p>
        </div>
      </div>
    </div>
  )
}