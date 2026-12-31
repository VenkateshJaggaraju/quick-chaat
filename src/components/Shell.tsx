import '../styles/Shell.css'
import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { homeFor, useAuth } from '../auth/AuthContext'
import ChatBot from './ai_service/ChatBot'
import logo from '../assets/quick-chaat.jpg'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? 'shell-nav-link--active' : 'shell-nav-link'

type ThemePreference = 'light' | 'dark' | 'system'

const THEME_STORAGE_KEY = 'quickchaat.theme'

function initialTheme(): ThemePreference {
  const saved = localStorage.getItem(THEME_STORAGE_KEY)
  return saved === 'light' || saved === 'dark' || saved === 'system'
    ? saved
    : 'system'
}

export const Shell = ({ children }: { children: ReactNode }) => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [theme, setTheme] = useState<ThemePreference>(initialTheme)

  useEffect(() => {
    const systemPreference = window.matchMedia('(prefers-color-scheme: dark)')
    const applyTheme = () => {
      const resolvedTheme =
        theme === 'system' ? (systemPreference.matches ? 'dark' : 'light') : theme
      document.documentElement.dataset.theme = resolvedTheme
    }

    localStorage.setItem(THEME_STORAGE_KEY, theme)
    applyTheme()
    if (theme === 'system') systemPreference.addEventListener('change', applyTheme)

    return () => systemPreference.removeEventListener('change', applyTheme)
  }, [theme])

  const unread = useQuery({
    queryKey: ['unread'],
    enabled: !!user,
    refetchInterval: (query) =>
      query.state.status === 'error' ? false : 15000,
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
                {user?.role !== 'DELIVERY_PARTNER' && (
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
                )}
                <NavLink to="/orders" end className={navLinkClass}>My orders</NavLink>
              </>
            )}
            {(!user || user.role === 'CUSTOMER') && (
              <NavLink to="/restaurants" end className={navLinkClass}>
                Restaurants
              </NavLink>
            )}
            {user && ['RESTAURANT_OWNER', 'DELIVERY_PARTNER'].includes(user.role) && (
              <NavLink to="/reviews" end className={navLinkClass}>
                Reviews
              </NavLink>
            )}
            <NavLink to="/games" className={navLinkClass}>Games</NavLink>
            <NavLink to="/features" className={navLinkClass}>AI service</NavLink>
          </nav>

          <label className="shell-theme-control">
            <span>Theme</span>
            <select
              aria-label="Color theme"
              value={theme}
              onChange={(event) => setTheme(event.target.value as ThemePreference)}
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>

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
      <ChatBot />
    </div>
  )
}
