import {
  LayoutDashboard,
  LogOut,
  ReceiptText,
  Wallet,
} from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import Brand from '../common/Brand.jsx'
import { useAuth } from '../../hooks/useAuth.js'

const navigation = [
  { to: '/dashboard', label: 'Overview', Icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', Icon: ReceiptText },
  { to: '/budget', label: 'Monthly budget', Icon: Wallet },
]

function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand />
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => (isActive ? 'active' : undefined)}
            >
              <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-note">
          <strong>Your money, in focus.</strong>
          A clear starting point for mindful spending.
        </div>
      </aside>

      <main className="main-panel">
        <div className="topbar">
          <span className="topbar-label">Personal finance workspace</span>
          <div className="profile-chip">
            <span className="avatar" aria-hidden="true">
              {user?.name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase()}
            </span>
            <span className="profile-name">{user?.name || user?.email}</span>
            <button className="logout-button" type="button" onClick={handleLogout}>
              <LogOut size={17} aria-hidden="true" />
              <span>Log out</span>
            </button>
          </div>
        </div>
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default AppLayout
