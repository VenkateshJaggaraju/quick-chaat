import '../styles/ResetPassword.css'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { api, errorMessage } from '../api/client'
import logo from '../assets/quick-chaat.jpg'

export const ResetPassword = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as { email?: string; otp?: string } | null
  const email = state?.email ?? ''
  const otp = state?.otp ?? ''
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Only reachable after the OTP step succeeded.
  if (!email || !otp) {
    return <Navigate to="/login" replace />
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage('')

    if (newPassword !== confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }

    setSubmitting(true)

    try {
      await api.post('/api/auth/reset-password', {
        email,
        otp,
        newPassword,
      })
      navigate('/login', { replace: true, state: { resetComplete: true } })
    } catch (error) {
      setMessage(errorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="resetpassword-utility-1">
      <section className="resetpassword-utility-2">
        <img src={logo} alt="QuickChaat" className="resetpassword-utility-3" />
        <h1 className="resetpassword-utility-4">Create a new password</h1>
        <p className="resetpassword-utility-5">
          Choose a new password and enter it again to confirm.
        </p>

        <form onSubmit={submit} className="resetpassword-utility-6">
          <div>
            <label htmlFor="new-password" className="resetpassword-utility-7">New password</label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className="resetpassword-utility-8"
            />
          </div>
          <div>
            <label htmlFor="confirm-password" className="resetpassword-utility-7">Re-enter password</label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="resetpassword-utility-8"
            />
          </div>
          {message && <p role="alert" className="resetpassword-utility-9">{message}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="resetpassword-utility-10"
          >
            {submitting ? 'Updating…' : 'Update password'}
          </button>
        </form>

        <p className="resetpassword-utility-11">
          <Link to="/login" className="resetpassword-utility-12">Back to login</Link>
        </p>
      </section>
    </main>
  )
}

