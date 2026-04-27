import { useState, useEffect } from 'react'
import api from '../api'

interface Factura {
  id: number
  monto: number
  estado: string
  fecha_emitida: string
  cita_canino: string
}

export default function Facturas() {
  const [facturas, setFacturas] = useState<Factura[]>([])
  const [form, setForm] = useState({ metodo: 'EFECTIVO', monto: '' })

  useEffect(() => {
    loadFacturas()
  }, [])

  const loadFacturas = async () => {
    const res = await api.get<Factura[]>('/facturas/')
    setFacturas(res.data.results || res.data)
  }

  const handlePagar = async (id: number) => {
    try {
      await api.post(`/facturas/${id}/pagar/`, { metodo: form.metodo, monto: parseFloat(form.monto) })
      loadFacturas()
    } catch {
      alert('Error al registrar pago')
    }
  }

  const downloadPDF = (id: number) => {
    const token = localStorage.getItem('vetapp_access')
    window.open(`http://localhost:8000/api/facturas/${id}/pdf/?format=pdf`, '_blank')
  }

  const getBadgeClass = (estado: string) => {
    switch (estado) {
      case 'PENDIENTE': return 'badge badge-pending'
      case 'PAGADA': return 'badge badge-paid'
      case 'CANCELADA': return 'badge badge-cancelled'
      default: return 'badge'
    }
  }

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.5rem' }}>Facturas</h1>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Paciente</th>
              <th>Monto</th>
              <th>Fecha</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {facturas.map(f => (
              <tr key={f.id}>
                <td>#{f.id}</td>
                <td>{f.cita_canino}</td>
                <td>${f.monto}</td>
                <td>{new Date(f.fecha_emitida).toLocaleDateString()}</td>
                <td><span className={getBadgeClass(f.estado)}>{f.estado}</span></td>
                <td>
                  <button className="btn btn-sm btn-secondary" style={{ marginRight: '0.5rem' }} onClick={() => downloadPDF(f.id)}>PDF</button>
                  {f.estado === 'PENDIENTE' && (
                    <button className="btn btn-sm btn-primary" onClick={() => handlePagar(f.id)}>Pagar</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}