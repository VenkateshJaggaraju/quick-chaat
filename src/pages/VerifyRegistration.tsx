import '../styles/VerifyRegistration.css'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { api, errorMessage } from '../api/client'
import { homeFor, useAuth } from '../auth/AuthContext'
import type { AuthResponse } from '../types'
import logo from '../assets/quick-chaat.jpg'

export const VerifyRegistration = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { completeAuth } = useAuth()
  const [email, setEmail] = useState(searchParams.get('email') ?? '')
  const [otp, setOtp] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const continueTo = searchParams.get('continue')

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')
    setSubmitting(true)

    try {
      const response = await api.post<AuthResponse>('/api/auth/register/verify', {
        email,
        otp,
      })
      const user = completeAuth(response.data)
      const destination = continueTo?.startsWith('/') && !continueTo.startsWith('//')
        ? continueTo
        : homeFor(user.role)
      navigate(destination, { replace: true })
    } catch (error) {
      setMessage(errorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="verifyregistration-utility-1">
      <section className="verifyregistration-utility-2">
        <img src={logo} alt="QuickChaat" className="verifyregistration-utility-3" />
        <h1 className="verifyregistration-utility-4">Check your email</h1>
        <p className="verifyregistration-utility-5">
          Enter the six digit code we sent to finish creating your QuickChaat account.
        </p>

        <form onSubmit={submit} className="verifyregistration-utility-6">
          <div>
            <label htmlFor="verification-email" className="verifyregistration-utility-7">Email</label>
            <input
              id="verification-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="verifyregistration-utility-8"
            />
          </div>
          <div>
            <label htmlFor="verification-code" className="verifyregistration-utility-7">Verification code</label>
            <input
              id="verification-code"
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              autoComplete="one-time-code"
              required
              value={otp}
              onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
              className="verifyregistration-utility-9"
            />
          </div>
          {message && <p role="status" className="verifyregistration-utility-10">{message}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="verifyregistration-utility-11"
          >
            {submitting ? 'Verifying…' : 'Verify and continue'}
          </button>
        </form>

        <p className="verifyregistration-utility-12">
          Need to try again? <Link to="/register" className="verifyregistration-utility-13">Back to registration</Link>
        </p>
      </section>
    </main>
  )
}

