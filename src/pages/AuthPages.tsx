import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { homeFor, useAuth } from '../auth/AuthContext'
import { api, errorMessage } from '../api/client'
import { ErrorNote } from '../components/ui'
import type { Role } from '../types'
import { MotionBackground } from '../components/MotionBackground'
import logo from '../assets/quick-chaat.jpg'
import '../styles/AuthPages.css'

const beginOAuth = (provider: 'google' | 'github') => {
  const baseUrl = (api.defaults.baseURL ?? window.location.origin).replace(/\/$/, '')
  window.location.assign(`${baseUrl}/oauth2/authorization/${provider}`)
}

const SLIDES = [
  {
    title: 'Order & Eat Delicious Food',
    description:
      'Freshly prepared burgers, fries, pizza, and local favorites delivered straight to your door.',
  },
  {
    title: 'Fast Local Delivery',
    description:
      'Track your meal in real time from the kitchen to your doorstep with QuickBite.',
  },
  {
    title: 'Exclusive Daily Deals',
    description:
      'Unlock special combos, member offers, and quick reorders on your favorite meals.',
  },
]

const FoodShowcase = () => {
  const [activeSlide, setActiveSlide] = useState(0)
  const current = SLIDES[activeSlide]

  return (
    <div className="auth-showcase">
      <svg
        aria-hidden="true"
        viewBox="0 0 320 240"
        className="auth-showcase-art"
      >
        <circle cx="58" cy="56" r="24" fill="none" stroke="#f97316" strokeWidth="10" opacity="0.65" />
        <path
          d="M225 46 C248 34, 274 52, 268 78 C264 95, 244 102, 232 94"
          fill="none"
          stroke="#ea580c"
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.7"
        />
        <circle cx="88" cy="186" r="14" fill="#4c1d95" opacity="0.85" />
        <circle cx="72" cy="118" r="5" fill="#dc2626" />
        <circle cx="256" cy="145" r="5" fill="#dc2626" />
        <path
          d="M156 196 Q162 184 168 196 T180 196"
          fill="none"
          stroke="#16a34a"
          strokeWidth="4"
          strokeLinecap="round"
        />

        <ellipse cx="160" cy="148" rx="104" ry="34" fill="#cbd5e1" />
        <ellipse cx="160" cy="143" rx="98" ry="30" fill="#f8fafc" />
        <ellipse cx="160" cy="143" rx="76" ry="21" fill="#ef4444" />

        <polygon points="94,76 138,76 132,126 100,126" fill="#dc2626" />
        <rect x="100" y="54" width="7" height="24" rx="2" fill="#fde047" />
        <rect x="109" y="48" width="7" height="30" rx="2" fill="#facc15" />
        <rect x="118" y="52" width="7" height="26" rx="2" fill="#fde047" />
        <rect x="126" y="58" width="6" height="20" rx="2" fill="#eab308" />

        <path d="M144 96 C144 74, 204 74, 204 96 Z" fill="#f59e0b" />
        <circle cx="162" cy="84" r="1.8" fill="#fef3c7" />
        <circle cx="176" cy="81" r="1.8" fill="#fef3c7" />
        <circle cx="188" cy="86" r="1.8" fill="#fef3c7" />
        <path d="M142 98 Q151 104 160 98 T178 98 T196 98 L206 98" fill="none" stroke="#22c55e" strokeWidth="4.5" strokeLinecap="round" />
        <rect x="143" y="102" width="62" height="9" rx="4.5" fill="#78350f" />
        <rect x="144" y="111" width="60" height="8" rx="4" fill="#fbbf24" />

        <polygon points="96,138 144,124 128,154" fill="#fbbf24" />
        <circle cx="116" cy="137" r="3.5" fill="#dc2626" />
        <circle cx="127" cy="134" r="3" fill="#dc2626" />

        <rect x="172" y="118" width="46" height="18" rx="9" fill="#fde68a" />
        <rect x="174" y="123" width="42" height="8" rx="4" fill="#e11d48" />
        <path d="M178 127 Q185 123 192 127 T206 127" fill="none" stroke="#facc15" strokeWidth="2.5" strokeLinecap="round" />

        <ellipse cx="152" cy="144" rx="18" ry="9" transform="rotate(-12 152 144)" fill="#b45309" />
        <rect x="124" y="143" width="14" height="5" rx="2.5" transform="rotate(-12 124 143)" fill="#fef3c7" />
      </svg>

      <div className="auth-showcase-copy">
        <h2 className="auth-showcase-title">
          {current.title}
        </h2>
        <p className="auth-showcase-description">
          {current.description}
        </p>

        <div className="auth-slide-dots" role="tablist" aria-label="Showcase slides">
          {SLIDES.map((slide, idx) => (
            <button
              key={slide.title}
              type="button"
              onClick={() => setActiveSlide(idx)}
              aria-label={`Show slide ${idx + 1}: ${slide.title}`}
              className={`auth-slide-dot ${idx === activeSlide ? 'auth-slide-dot--active' : 'auth-slide-dot--inactive'}`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

const RegisterShowcase = () => {
  return (
    <div className="register-showcase">
      {/* Brand Header */}
      <div className="register-showcase-logo-wrap">
        <img src={logo} alt="QuickBite" className="auth-logo" />
      </div>

      {/* Hero Copy */}
      <div className="register-showcase-copy">
        <h2 className="register-showcase-title">
          Order your favorite food and let{' '}
          <span className="register-showcase-brand">QuickBite</span> deliver it for you!
        </h2>
      </div>

      {/* Healthy Meal Bowl Illustration */}
      <div className="register-showcase-art">
        <svg
          aria-hidden="true"
          viewBox="0 0 320 175"
        >
          <path
            d="M24 58 C24 128, 86 164, 160 164 C234 164, 296 128, 296 58 Z"
            fill="#d97706"
          />
          <path
            d="M32 58 C32 122, 90 156, 160 156 C230 156, 288 122, 288 58 Z"
            fill="#f59e0b"
          />
          <ellipse cx="160" cy="58" rx="136" ry="26" fill="#fbbf24" />
          <ellipse cx="160" cy="58" rx="124" ry="21" fill="#fef3c7" />

          <ellipse cx="135" cy="54" rx="34" ry="13" transform="rotate(-8 135 54)" fill="#22c55e" />
          <ellipse cx="185" cy="52" rx="38" ry="14" transform="rotate(10 185 52)" fill="#16a34a" />
          <ellipse cx="160" cy="46" rx="30" ry="11" fill="#4ade80" />

          <circle cx="176" cy="42" r="6.5" fill="#15803d" />
          <circle cx="190" cy="46" r="6.5" fill="#16a34a" />
          <circle cx="204" cy="50" r="6" fill="#22c55e" />
          <circle cx="164" cy="49" r="5.5" fill="#15803d" />

          <rect x="132" y="54" width="24" height="22" rx="5" fill="#d97706" />
          <rect x="135" y="56" width="18" height="7" rx="2" fill="#f59e0b" />
          <rect x="158" y="60" width="24" height="22" rx="5" fill="#b45309" />
          <rect x="161" y="62" width="18" height="7" rx="2" fill="#d97706" />

          <circle cx="208" cy="66" r="5" fill="#facc15" />
          <circle cx="220" cy="64" r="5" fill="#fde047" />
          <circle cx="214" cy="75" r="5" fill="#eab308" />
          <circle cx="96" cy="66" r="8" fill="#ef4444" />
          <circle cx="93" cy="63" r="2.2" fill="#fca5a5" />
          <circle cx="112" cy="70" r="7.5" fill="#dc2626" />

          <ellipse cx="78" cy="50" rx="18" ry="12" transform="rotate(-14 78 50)" fill="#fffbeb" />
          <circle cx="79" cy="50" r="6.5" fill="#facc15" />
          <ellipse cx="106" cy="44" rx="16" ry="11" transform="rotate(8 106 44)" fill="#fef3c7" />
          <circle cx="106" cy="44" r="5.5" fill="#eab308" />
        </svg>
      </div>
    </div>
  )
}

export const Login = () => {
  const { user, login, logout, forgotPassword } = useAuth()
  const nav = useNavigate()
  const [searchParams] = useSearchParams()
  const ownerLoginOnly = searchParams.get('role') === 'RESTAURANT_OWNER'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [forgotSubmitting, setForgotSubmitting] = useState(false)
  const [err, setErr] = useState<string>()
  const [notice, setNotice] = useState<string>()

  if (user) {
    if (ownerLoginOnly && user.role !== 'RESTAURANT_OWNER') {
      return (
        <main className="auth-access-denied">
          <section className="auth-access-denied-card">
            <p role="alert" className="auth-alert">
              You are restricted from adding restaurants. Sign in with a restaurant owner account.
            </p>
            <button className="auth-submit--login" onClick={() => void logout()}>
              Sign out
            </button>
          </section>
        </main>
      )
    }
    return <Navigate to={homeFor(user.role)} replace />
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setErr(undefined)
    setNotice(undefined)
    setSubmitting(true)

    try {
      const loggedInUser = await login(email, password)
      if (ownerLoginOnly && loggedInUser.role !== 'RESTAURANT_OWNER') {
        await logout()
        setErr(
          'You are restricted from adding restaurants. Sign in with a restaurant owner account.',
        )
        return
      }
      if (rememberMe) {
        localStorage.setItem('qb.rememberedEmail', email)
      } else {
        localStorage.removeItem('qb.rememberedEmail')
      }
      nav(homeFor(loggedInUser.role))
    } catch (x) {
      setErr(errorMessage(x))
    } finally {
      setSubmitting(false)
    }
  }

  const requestPasswordReset = async () => {
    const normalizedEmail = email.trim()

    setErr(undefined)
    setNotice(undefined)

    if (!normalizedEmail) {
      setErr('Enter your email address first.')
      return
    }

    setForgotSubmitting(true)

    try {
      // Throws (404 "No account found...") for an unregistered email, so we stay on the login page.
      await forgotPassword(normalizedEmail)
      nav('/forgot-password', { state: { email: normalizedEmail } })
    } catch (x) {
      setErr(errorMessage(x))
    } finally {
      setForgotSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <MotionBackground variant="login" />

      <section className="auth-card auth-card--login">
        <FoodShowcase />

        <div className="auth-panel--login">
          <div className="auth-header--login">
            <img src={logo} alt="QuickBite" className="auth-header-logo" />
            <h1 className="auth-title--login">Welcome User</h1>
            <p className="auth-description--login">
              {ownerLoginOnly
                ? 'Sign in with your restaurant owner account to add and manage restaurants.'
                : 'Sign in to your QuickBite account to order fresh meals and track deliveries.'}
            </p>
          </div>

          <form onSubmit={submit} className="auth-form--login">
            <div className="auth-field">
              <label htmlFor="login-email" className="auth-label">
                Email Id
              </label>
              <input
                id="login-email"
                type="email"
                placeholder="Email Id"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="auth-login-input"
              />
              <span
                aria-hidden="true"
                className="auth-icon--field"
              >
                <svg className="auth-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
              </span>
            </div>

            <div className="auth-field">
              <label htmlFor="login-password" className="auth-label">
                Password
              </label>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="auth-login-input"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="auth-password-toggle"
              >
                {showPassword ? (
                  <svg className="auth-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                ) : (
                  <svg className="auth-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M3 3l18 18" />
                    <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 8 10 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3.5 8 10 8a9.74 9.74 0 0 0 5.39-1.61" />
                  </svg>
                )}
              </button>
            </div>

            <div className="auth-login-options">
              <label className="auth-checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="auth-checkbox"
                />
                <span>Remember Me</span>
              </label>

              <button
                type="button"
                onClick={requestPasswordReset}
                disabled={forgotSubmitting}
                className="auth-forgot"
              >
                {forgotSubmitting ? 'Sending...' : 'Forgot Password'}
              </button>
            </div>

            <ErrorNote msg={err} />
            {notice && (
              <p role="status" className="auth-notice">
                {notice}
              </p>
            )}

            <button type="submit" disabled={submitting} className="auth-submit--login">
              {submitting ? 'Logging in...' : 'Login'}
            </button>

            {!ownerLoginOnly ? <>
            <button
              type="button"
              onClick={() => beginOAuth('google')}
              className="auth-oauth--login"
            >
              <svg className="auth-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.5-1.14 2.77-2.4 3.62v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.48z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.01c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.26v3.11C3.23 21.3 7.28 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.61H1.26A11.93 11.93 0 0 0 0 12c0 1.93.46 3.75 1.26 5.39l4.02-3.11z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.28 0 3.23 2.7 1.26 6.61l4.02 3.11c.95-2.85 3.6-4.97 6.72-4.97z"
                />
              </svg>
              <span>Sign in Google</span>
            </button>
            <button
              type="button"
              onClick={() => beginOAuth('github')}
              className="auth-oauth--login"
            >
              <svg className="auth-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path
                  d={[
                    'M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.53v-2.04c-3.1.67-3.76-1.32-3.76-1.32-.5-1.28-1.24',
                    '-1.62-1.24-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 1.7 2.62 1.21 3.26.92.1-.72.39-',
                    '1.21.71-1.49-2.48-.28-5.09-1.24-5.09-5.51 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3',
                    '.05 1.15a10.6 10.6 0 0 1 5.55 0c2.11-1.45 3.05-1.15 3.05-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.7',
                    '8 1.15 3 0 4.28-2.61 5.23-5.1 5.5.4.35.76 1.03.76 2.08V22c0 .29.2.63.76.52A11.1 11.1 0 0 0 12 .9Z',
                  ].join('')}
                />
              </svg>
              <span>Sign in with GitHub</span>
            </button>
            </> : null}
          </form>

          <p className="auth-footer--login">
            Don't have an account?{' '}
            <Link
              to={ownerLoginOnly ? '/register?role=RESTAURANT_OWNER' : '/register'}
              className="auth-link--login"
            >
              Sign Up
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}

export const Register = () => {
  const { register } = useAuth()
  const nav = useNavigate()
  const [searchParams] = useSearchParams()
  const requestedRole = searchParams.get('role')
  const ownerSignupOnly = requestedRole === 'RESTAURANT_OWNER'
  const initialRole: Role = ownerSignupOnly ? 'RESTAURANT_OWNER' : 'CUSTOMER'

  const [f, setF] = useState<{
    fullName: string
    email: string
    password: string
    phone: string
    role: Role
  }>({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    role: initialRole,
  })
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [err, setErr] = useState<string>()

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setErr(undefined)

    if (!acceptedTerms) {
      setErr('Please accept the Privacy Policy and Terms of Service to continue.')
      return
    }

    setSubmitting(true)
    try {
      await register(f)
      nav(`/verify-email?email=${encodeURIComponent(f.email)}`)
    } catch (x) {
      setErr(errorMessage(x))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <MotionBackground variant="register" />

      <section className="auth-card auth-card--register">
        <RegisterShowcase />

        {/* Right Form Panel */}
        <div className="auth-panel--register">
          <div className="auth-header--register">
            <h1 className="auth-title--register">
              Let's create your account and get discounts up to 50%.
            </h1>
            <p className="auth-description--register">
              Join QuickBite to discover nearby kitchens and enjoy fast doorstep delivery.
            </p>
          </div>

          <form onSubmit={submit} className="auth-form--register">
            {/* Full name */}
            <div>
              <label
                htmlFor="register-name"
                className="auth-label--register"
              >
                Full name
              </label>
              <input
                id="register-name"
                type="text"
                placeholder="Your name"
                autoComplete="name"
                value={f.fullName}
                onChange={(e) => setF({ ...f, fullName: e.target.value })}
                required
                className="auth-register-input"
              />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="register-email"
                className="auth-label--register"
              >
                Email
              </label>
              <input
                id="register-email"
                type="email"
                placeholder="Your email"
                autoComplete="email"
                value={f.email}
                onChange={(e) => setF({ ...f, email: e.target.value })}
                required
                className="auth-register-input"
              />
            </div>

            {/* Phone number */}
            <div>
              <label
                htmlFor="register-phone"
                className="auth-label--register"
              >
                Phone number
              </label>
              <input
                id="register-phone"
                type="tel"
                placeholder="Your phone number"
                autoComplete="tel"
                value={f.phone}
                onChange={(e) => setF({ ...f, phone: e.target.value })}
                className="auth-register-input"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="register-password"
                className="auth-label--register"
              >
                Password
              </label>
              <input
                id="register-password"
                type="password"
                placeholder="Your password"
                autoComplete="new-password"
                minLength={8}
                value={f.password}
                onChange={(e) => setF({ ...f, password: e.target.value })}
                required
                className="auth-register-input"
              />
            </div>

            {/* Role */}
            <div>
              <label
                htmlFor="register-role"
                className="auth-label--register"
              >
                I am a
              </label>
              {ownerSignupOnly ? (
                <p className="auth-owner-copy">
                  Restaurant owner
                </p>
              ) : (
                <select
                  id="register-role"
                  className="auth-select"
                  value={f.role}
                  onChange={(e) =>
                    setF({
                      ...f,
                      role: e.target.value as Role,
                    })
                  }
                  aria-label="I am a"
                >
                  <option value="CUSTOMER">Customer</option>
                  <option value="RESTAURANT_OWNER">Restaurant owner</option>
                  <option value="DELIVERY_PARTNER">Delivery partner</option>
                </select>
              )}
            </div>

            {/* Privacy Policy & Terms Checkbox */}
            <label className="auth-terms">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="auth-terms-checkbox"
              />
              <span>
                I have read the{' '}
                <Link to="/register" className="auth-link--terms">
                  Privacy Policy
                </Link>{' '}
                and agree to the{' '}
                <Link to="/register" className="auth-link--terms">
                  Terms of Service
                </Link>
                .
              </span>
            </label>

            <ErrorNote msg={err} />

            {/* Sign Up Button */}
            <button
              type="submit"
              disabled={submitting}
              className="auth-submit--register"
            >
              {submitting ? 'Creating account...' : 'SIGN UP'}
            </button>

            {/* Sign up with Google */}
            <button
              type="button"
              onClick={() =>
                setErr('Google sign-up is not configured yet. Please fill in your details to register.')
              }
              className="auth-oauth--register"
            >
              <svg className="auth-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.5-1.14 2.77-2.4 3.62v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.48z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.01c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.26v3.11C3.23 21.3 7.28 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.61H1.26A11.93 11.93 0 0 0 0 12c0 1.93.46 3.75 1.26 5.39l4.02-3.11z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.28 0 3.23 2.7 1.26 6.61l4.02 3.11c.95-2.85 3.6-4.97 6.72-4.97z"
                />
              </svg>
              <span>Sign up with Google</span>
            </button>
          </form>

          {/* Footer Sign In Link */}
          <p className="auth-footer--register">
            Already have an account?{' '}
            <Link to="/login" className="auth-link--register">
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </main>
  )
}
