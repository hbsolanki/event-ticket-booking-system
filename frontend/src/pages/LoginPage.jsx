import { Lock, LogIn, Mail } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import FormField from '../components/FormField.jsx'
import { AUTH_MESSAGES, ROUTES } from '../constants.js'
import { useAuth } from '../context/AuthContext.jsx'

/** Sign-in page for existing EventHub users. */
export default function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    return <Navigate to={ROUTES.HOME} replace />
  }

  function validate() {
    const next = {}
    if (!email.trim()) {
      next.email = AUTH_MESSAGES.EMAIL_REQUIRED
    }
    if (!password) {
      next.password = AUTH_MESSAGES.PASSWORD_REQUIRED
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setServerError('')
    if (!validate()) {
      return
    }

    setSubmitting(true)
    try {
      await login(email.trim(), password)
      navigate(ROUTES.HOME)
    } catch (error) {
      setServerError(error?.response?.data?.detail || AUTH_MESSAGES.LOGIN_FAILED)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Sign in to EventHub</h1>
          <p className="mt-1 text-sm text-slate-600">Book tickets for upcoming events</p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <FormField
            id="login-email"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email}
            icon={Mail}
          />
          <FormField
            id="login-password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            autoComplete="current-password"
            error={errors.password}
            icon={Lock}
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? 'Signing in...' : 'Sign in'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          New here?{' '}
          <Link to={ROUTES.REGISTER} className="font-medium text-indigo-600 hover:text-indigo-700">
            Create account
          </Link>
        </p>
      </div>
    </main>
  )
}
