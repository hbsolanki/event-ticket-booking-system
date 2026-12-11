import { Lock, Mail, User, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import FormField from '../components/FormField.jsx'
import { AUTH_MESSAGES, MIN_PASSWORD_LENGTH, ROUTES } from '../constants.js'
import { useAuth } from '../context/AuthContext.jsx'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Registration page for creating a new EventHub account. */
export default function RegisterPage() {
  const { user, register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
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
    if (!name.trim()) {
      next.name = AUTH_MESSAGES.NAME_REQUIRED
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      next.email = AUTH_MESSAGES.EMAIL_INVALID
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      next.password = AUTH_MESSAGES.PASSWORD_MIN_LENGTH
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
      await register(email.trim(), password, name.trim())
      navigate(ROUTES.HOME)
    } catch (error) {
      const data = error?.response?.data
      if (data && typeof data === 'object') {
        const fieldErrors = {}
        for (const field of ['name', 'email', 'password']) {
          if (Array.isArray(data[field]) && data[field].length > 0) {
            fieldErrors[field] = data[field][0]
          }
        }
        if (Object.keys(fieldErrors).length > 0) {
          setErrors(fieldErrors)
          return
        }
        if (data.detail) {
          setServerError(data.detail)
          return
        }
      }
      setServerError(AUTH_MESSAGES.REGISTER_FAILED)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Create your account</h1>
          <p className="mt-1 text-sm text-slate-600">Join EventHub to book tickets</p>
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
            id="register-name"
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            autoComplete="name"
            error={errors.name}
            icon={User}
          />
          <FormField
            id="register-email"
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
            id="register-password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            error={errors.password}
            icon={Lock}
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? 'Creating account...' : 'Create account'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to={ROUTES.LOGIN} className="font-medium text-indigo-600 hover:text-indigo-700">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  )
}
