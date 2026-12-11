import { LogOut, ShieldCheck, Ticket } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '../constants.js'
import { useAuth } from '../hooks/useAuth.js'

/** Top navigation bar displaying links, user email, and logout control. */
export default function Navbar() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate(ROUTES.LOGIN)
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to={ROUTES.HOME} className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <Ticket className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          <span>EventHub</span>
        </Link>

        {user && (
          <nav className="flex items-center gap-4 text-sm">
            <Link to={ROUTES.HOME} className="font-medium text-slate-700 hover:text-indigo-600">
              Events
            </Link>
            <Link to={ROUTES.BOOKINGS} className="font-medium text-slate-700 hover:text-indigo-600">
              My Bookings
            </Link>
            {isAdmin && (
              <Link
                to={ROUTES.ADMIN}
                className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Admin</span>
              </Link>
            )}
            <Link
              to={ROUTES.PROFILE}
              className="font-medium text-slate-600 hover:text-indigo-600"
            >
              {user.name || user.email}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </nav>
        )}
      </div>
    </header>
  )
}
