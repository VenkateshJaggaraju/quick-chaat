import '../styles/Shell.css'
import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { homeFor, useAuth } from '../auth/AuthContext'
import logo from '../assets/quick-chaat.jpg'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? 'shell-nav-link--active' : 'shell-nav-link'

export default function Shell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const unread = useQuery({
    queryKey: ['unread'],
    enabled: !!user,
    refetchInterval: 15000,
    queryFn: async () =>
      (
        await api.get<{ count: number }>('/api/notifications/unread-count')
      ).data.count,
  })

  return (
    <div className="shell-utility-1">
      <header className="shell-utility-2">
        <div className="shell-utility-3">
          <NavLink to={user ? homeFor(user.role) : '/'} aria-label="QuickChaat home" className="shell-utility-4">
            <img src={logo} alt="QuickChaat" className="shell-utility-5" />
          </NavLink>

          <nav className="shell-utility-6">
            <NavLink to={user ? homeFor(user.role) : '/'} end className={({ isActive }) => isActive ? 'shell-nav-link--active' : 'shell-nav-link'}>
              Home
            </NavLink>
            {user?.role !== 'RESTAURANT_OWNER' && (
              <>
                <NavLink
                  to="/cart"
                  end
                  onClick={(event) => {
                    if (user && user.role !== 'CUSTOMER') event.preventDefault()
                  }}
                  aria-disabled={!!user && user.role !== 'CUSTOMER'}
                  title={user && user.role !== 'CUSTOMER' ? 'Cart is available to customers only' : undefined}
                  className={({ isActive }) => {
                    const restricted = !!user && user.role !== 'CUSTOMER'
                    return `${isActive ? 'shell-nav-link--active' : 'shell-nav-link'} ${restricted ? 'shell-nav-link--restricted' : ''}`
                  }}
                >
                  Cart
                </NavLink>
                <NavLink to="/orders" end className={navLinkClass}>My orders</NavLink>
              </>
            )}
            {(!user || user.role === 'CUSTOMER') && (
              <NavLink to="/restaurants" end className={navLinkClass}>
                Restaurants
              </NavLink>
            )}
            <NavLink to="/games" className={navLinkClass}>Games</NavLink>
            <NavLink to="/features" className={navLinkClass}>AI service</NavLink>
          </nav>

          {user ? <><NavLink
            to="/notifications"
            className="shell-utility-7"
            aria-label="Notifications"
          >
            Alerts
            {unread.data ? (
              <span className="shell-utility-8">
                {unread.data}
              </span>
            ) : null}
          </NavLink>

          <span className="shell-utility-9">{user.fullName}</span>
          <button
            className="btn-ghost"
            onClick={async () => {
              await logout()
              navigate('/login')
            }}
          >
            Sign out
          </button>
          </> : <div className="shell-utility-10">
            <Link to="/login" className="shell-utility-11">Login</Link>
            <Link to="/register" className="shell-utility-12">Sign up</Link>
          </div>}
        </div>
      </header>

      <main className="shell-utility-13">{children}</main>
    </div>
  )
}
