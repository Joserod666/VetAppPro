import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../App'

export default function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const menuItems = user?.rol === 'ADMIN'
    ? [
        { path: '/', label: 'Dashboard' },
        { path: '/perfil', label: 'Mi Perfil' },
        { path: '/usuarios', label: 'Usuarios' },
        { path: '/citas', label: 'Citas' },
        { path: '/historia', label: 'Historia Clínica' },
        { path: '/caninos', label: 'Pacientes' },
        { path: '/servicios', label: 'Servicios' },
        { path: '/facturas', label: 'Facturas' },
      ]
    : user?.rol === 'VETERINARIO' || user?.rol === 'AUXILIAR' || user?.rol === 'PELUQUERO'
    ? [
        { path: '/', label: 'Dashboard' },
        { path: '/perfil', label: 'Mi Perfil' },
        { path: '/citas', label: 'Citas' },
        { path: '/historia', label: 'Historia Clínica' },
        { path: '/caninos', label: 'Pacientes' },
        { path: '/servicios', label: 'Servicios' },
        { path: '/facturas', label: 'Facturas' },
      ]
    : [
        { path: '/', label: 'Dashboard' },
        { path: '/perfil', label: 'Mi Perfil' },
        { path: '/mis-servicios', label: 'Servicios' },
        { path: '/citas', label: 'Mis Citas' },
        { path: '/caninos', label: 'Mis Caninos' },
        { path: '/historia', label: 'Mi Historia' },
        { path: '/facturas', label: 'Mis Facturas' },
      ]

  const isActive = (path: string) => location.pathname === path

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      <aside style={{ width: 240, background: '#1e293b', color: 'white', padding: '1rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>VetApp Pro</h2>
        <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '1rem' }}>{user?.rol}</p>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {menuItems.map(item => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              style={{
                padding: '0.625rem 1rem',
                borderRadius: 6,
                color: 'white',
                textDecoration: 'none',
                fontSize: '0.875rem',
                background: isActive(item.path) ? '#2563eb' : 'transparent',
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </aside>
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#f8fafc' }}>
        <header style={{ padding: '1rem 1.5rem', background: 'white', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 500 }}>
            {user?.first_name} {user?.last_name}
            <span style={{ color: '#64748b', marginLeft: '0.5rem' }}>({user?.username})</span>
          </span>
          <button onClick={handleLogout} className="btn btn-secondary btn-sm">Cerrar Sesión</button>
        </header>
        <div style={{ padding: '1.5rem', overflow: 'auto' }}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}