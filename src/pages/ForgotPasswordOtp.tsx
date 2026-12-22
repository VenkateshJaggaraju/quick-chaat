import '../styles/ForgotPasswordOtp.css'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { api, errorMessage } from '../api/client'
import logo from '../assets/quick-chaat.jpg'

const RESEND_SECONDS = 30

export const ForgotPasswordOtp = () => {
  const location = useLocation()
  const navigate = useNavigate()
  // The email is only ever set by the login page AFTER the backend confirmed the account exists.
  const email = (location.state as { email?: string } | null)?.email ?? ''
  const [otp, setOtp] = useState('')
  const [message, setMessage] = useState('')
  const [info, setInfo] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [cooldown, setCooldown] = useState(RESEND_SECONDS)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  // Opened directly (or after a refresh) without a verified email -> back to login.
  if (!email) {
    return <Navigate to="/login" replace />
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')
    setInfo('')
    setSubmitting(true)

    try {
      await api.post('/api/auth/verify-reset-otp', { email, otp })
      navigate('/reset-password', { replace: true, state: { email, otp } })
    } catch (error) {
      setMessage(errorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  const resend = async () => {
    setMessage('')
    setInfo('')

    try {
      await api.post('/api/auth/forgot-password', { email })
      setOtp('')
      setCooldown(RESEND_SECONDS)
      setInfo('A new code has been sent.')
    } catch (error) {
      setMessage(errorMessage(error))
    }
  }

  return (
    <main className="forgotpasswordotp-utility-1">
      <section className="forgotpasswordotp-utility-2">
        <img src={logo} alt="QuickBite" className="forgotpasswordotp-utility-3" />
        <h1 className="forgotpasswordotp-utility-4">Verify reset code</h1>
        <p className="forgotpasswordotp-utility-5">
          Enter the six-digit OTP sent to your email address.
        </p>

        <form onSubmit={submit} className="forgotpasswordotp-utility-6">
          <p className="forgotpasswordotp-utility-7">
            Code sent to <span className="forgotpasswordotp-utility-8">{email}</span>
          </p>
          <div>
            <label htmlFor="reset-otp" className="forgotpasswordotp-utility-9">OTP</label>
            <input
              id="reset-otp"
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              autoComplete="one-time-code"
              required
              value={otp}
              onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
              className="forgotpasswordotp-utility-10"
            />
          </div>
          {message && <p role="alert" className="forgotpasswordotp-utility-11">{message}</p>}
          {info && <p role="status" className="forgotpasswordotp-utility-12">{info}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="forgotpasswordotp-utility-13"
          >
            {submitting ? 'Verifying…' : 'Verify OTP'}
          </button>
        </form>

        <p className="forgotpasswordotp-utility-14">
          <button
            type="button"
            onClick={resend}
            disabled={cooldown > 0}
            className="forgotpasswordotp-utility-15"
          >
            {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
          </button>
          <span className="forgotpasswordotp-utility-16">·</span>
          <Link to="/login" className="forgotpasswordotp-utility-17">Back to login</Link>
        </p>
      </section>
    </main>
  )
}
