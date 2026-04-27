import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useState, createContext, useContext } from 'react'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Citas from './pages/Citas'
import HistoriaClinica from './pages/HistoriaClinica'
import Caninos from './pages/Caninos'
import Servicios from './pages/Servicios'
import MisServicios from './pages/MisServicios'
import Facturas from './pages/Facturas'
import Perfil from './pages/Perfil'
import Usuarios from './pages/Usuarios'
import Layout from './components/Layout'

interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  rol: string
}

interface AuthContextType {
  user: User | null
  login: (user: User) => void
  logout: () => void
}

export const AuthContext = createContext<AuthContextType>({} as AuthContextType)

export const useAuth = () => useContext(AuthContext)

function App() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('vetapp_user')
    return saved ? JSON.parse(saved) : null
  })

  const login = (user: User) => {
    setUser(user)
    localStorage.setItem('vetapp_user', JSON.stringify(user))
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('vetapp_user')
    localStorage.removeItem('vetapp_access')
    localStorage.removeItem('vetapp_refresh')
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
          <Route path="/" element={user ? <Layout /> : <Navigate to="/login" />}>
            <Route index element={<Dashboard />} />
            <Route path="perfil" element={<Perfil />} />
            <Route path="usuarios" element={<Usuarios />} />
            <Route path="citas" element={<Citas />} />
            <Route path="historia" element={<HistoriaClinica />} />
            <Route path="caninos" element={<Caninos />} />
            <Route path="servicios" element={<Servicios />} />
            <Route path="facturas" element={<Facturas />} />
            <Route path="mis-servicios" element={<MisServicios />} />
            <Route path="compras" element={<Facturas />} />
          </Route>
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthContext.Provider>
  )
}

export default App