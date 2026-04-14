import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom'
import Landing   from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Packages  from './pages/Packages'
import Vehicles  from './pages/Vehicles'
import Routes_   from './pages/Routes'
import Assign    from './pages/Assign'
import AlgoLab   from './pages/AlgoLab'
import Admin     from './pages/Admin'

const NAV = [
  { to: '/dashboard', icon: '◈', label: 'Dashboard',     color: '#2dd4bf' },
  { to: '/packages',  icon: '⬡', label: 'Packages',      color: '#60a5fa' },
  { to: '/vehicles',  icon: '⬢', label: 'Vehicles',      color: '#34d399' },
  { to: '/routes',    icon: '◎', label: 'Routes',        color: '#a78bfa' },
  { to: '/assign',    icon: '⊕', label: 'Assign',        color: '#fbbf24' },
  { to: '/algo',      icon: '⚙', label: 'Algorithm Lab', color: '#fb7185' },
  { to: '/admin',     icon: '⊞', label: 'Admin',         color: '#2dd4bf' },
]

function Sidebar() {
  return (
    <aside style={{
      width: 228, background: '#060d1c',
      borderRight: '1px solid #0f1e35',
      display: 'flex', flexDirection: 'column',
      padding: '20px 10px',
      position: 'fixed', height: '100vh', zIndex: 10,
    }}>
      {/* Logo */}
      <div style={{ padding: '4px 10px 28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src="/logo.svg" alt="RouteIQ logo"
            style={{ width: 36, height: 36, borderRadius: 10, boxShadow: '0 0 16px rgba(45,212,191,0.25)', flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: '#f0f6ff', letterSpacing: '-0.02em' }}>
              Route<span style={{ background: 'linear-gradient(135deg,#2dd4bf,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>IQ</span>
            </div>
            <div style={{ fontSize: 10, color: '#3d5a80', fontWeight: 500, letterSpacing: '0.04em' }}>LOGISTICS INTELLIGENCE</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
        <div className="section-label" style={{ padding: '0 10px 6px' }}>NAVIGATION</div>
        {NAV.map(n => (
          <NavLink key={n.to} to={n.to}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            style={({ isActive }) => isActive ? { '--accent': n.color } : {}}>
            <span style={{ fontSize: 15, width: 20, textAlign: 'center' }}>{n.icon}</span>
            <span>{n.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ padding: '14px 10px 0', borderTop: '1px solid #0f1e35' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <div className="pulse-dot" />
          <span style={{ fontSize: 11, color: '#3d5a80' }}>Backend connected</span>
        </div>
        <div style={{ fontSize: 10, color: '#1e3050', fontFamily: 'JetBrains Mono, monospace' }}>
          v2.0 · 5 Algorithm Modules
        </div>
      </div>
    </aside>
  )
}

function AppShell() {
  const loc = useLocation()
  const isLanding = loc.pathname === '/'

  if (isLanding) return (
    <Routes>
      <Route path="/" element={<Landing />} />
    </Routes>
  )

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{ marginLeft: 228, flex: 1, padding: '28px 32px', minHeight: '100vh', background: 'var(--bg-base)' }}>
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/packages"  element={<Packages />} />
          <Route path="/vehicles"  element={<Vehicles />} />
          <Route path="/routes"    element={<Routes_ />} />
          <Route path="/assign"    element={<Assign />} />
          <Route path="/algo"      element={<AlgoLab />} />
          <Route path="/admin"     element={<Admin />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}
