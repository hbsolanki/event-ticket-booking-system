import { LogOut, ShieldCheck, Ticket } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '../constants.js'
import { useAuth } from '../hooks/useAuth.js'

/** Top navigation bar displaying links, user profile link, and auth controls. */
export default function Navbar() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate(ROUTES.LOGIN)
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to={ROUTES.HOME} className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 rounded-lg">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-400 shadow-sm">
            <Ticket className="h-4 w-4 text-white" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-bold text-slate-900">EventHub</span>
        </Link>

        {user ? (
          <nav className="flex items-center gap-4 text-sm sm:gap-5">
            <Link
              to={ROUTES.EVENTS}
              className="font-medium text-slate-600 transition-colors hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 rounded"
            >
              Events
            </Link>
            <Link
              to={ROUTES.BOOKINGS}
              className="font-medium text-slate-600 transition-colors hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 rounded"
            >
              My Bookings
            </Link>
            {isAdmin && (
              <Link
                to={ROUTES.ADMIN}
                className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 font-medium text-brand-700 transition-colors hover:bg-brand-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Admin</span>
              </Link>
            )}
            <Link
              to={ROUTES.PROFILE}
              className="hidden font-medium text-slate-600 transition-colors hover:text-brand-600 sm:inline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 rounded"
            >
              {user.name || user.email}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </nav>
        ) : (
          <nav className="flex items-center gap-3 text-sm">
            <Link
              to={ROUTES.LOGIN}
              className="rounded-lg px-3 py-1.5 font-medium text-slate-600 transition-colors hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            >
              Sign in
            </Link>
            <Link
              to={ROUTES.REGISTER}
              className="rounded-lg bg-gradient-to-r from-brand-600 to-brand-500 px-3.5 py-1.5 font-semibold text-white shadow-sm transition-shadow hover:shadow-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            >
              Get started
            </Link>
          </nav>
        )}
      </div>
    </header>
  )
}
