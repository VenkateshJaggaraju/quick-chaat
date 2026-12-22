import '../styles/OAuthCallback.css'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { homeFor, useAuth } from '../auth/AuthContext'
import { ErrorNote } from '../components/ui'
import type { AuthResponse } from '../types'
import logo from '../assets/quick-chaat.jpg'

export const OAuthCallback = () => {
  const { completeAuth } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const handled = useRef(false)

  useEffect(() => {
    if (handled.current) return
    handled.current = true
    try {
      const encoded = new URLSearchParams(window.location.hash.slice(1)).get('qb_auth')
      if (!encoded) throw new Error('The sign-in provider did not return an account.')

      const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/')
      const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
      const bytes = Uint8Array.from(atob(padded), (character) => character.charCodeAt(0))
      const auth = JSON.parse(new TextDecoder().decode(bytes)) as AuthResponse
      const user = completeAuth(auth)

      window.history.replaceState(null, '', '/oauth2/callback')
      navigate(homeFor(user.role), { replace: true })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not complete provider sign-in.')
    }
  }, [completeAuth, navigate])

  return (
    <main className="oauthcallback-utility-1">
      <img src={logo} alt="QuickChaat" className="oauthcallback-utility-2" />
      <h1 className="oauthcallback-utility-3">Completing sign-in</h1>
      {error ? <ErrorNote msg={error} /> : <p>Please wait while QuickChaat signs you in…</p>}
    </main>
  )
}
