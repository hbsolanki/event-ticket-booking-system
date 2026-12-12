import { useEffect, useState } from 'react'
import { LogOut, Menu, ShieldCheck, Ticket, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '../constants.js'
import { useAuth } from '../hooks/useAuth.js'

const NAV_LINK_CLASS =
  'rounded-md font-medium text-slate-600 transition-colors duration-150 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300'

/** Top navigation bar with sticky glass surface and keyboard-accessible mobile menu. */
export default function Navbar() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    if (!mobileOpen) {
      return undefined
    }
    function handleEscape(e) {
      if (e.key === 'Escape') {
        setMobileOpen(false)
      }
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [mobileOpen])

  function handleLogout() {
    setMobileOpen(false)
    logout()
    navigate(ROUTES.LOGIN)
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          to={ROUTES.HOME}
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-400 shadow-sm">
            <Ticket className="h-4 w-4 text-white" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-bold text-slate-900">EventHub</span>
        </Link>

        {user ? (
          <>
            <nav className="hidden items-center gap-5 text-sm sm:flex" aria-label="Main navigation">
              <Link to={ROUTES.EVENTS} className={NAV_LINK_CLASS}>
                Events
              </Link>
              <Link to={ROUTES.BOOKINGS} className={NAV_LINK_CLASS}>
                My Bookings
              </Link>
              {isAdmin && (
                <Link
                  to={ROUTES.ADMIN}
                  className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 font-medium text-brand-700 transition-colors duration-150 hover:bg-brand-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Admin</span>
                </Link>
              )}
              <Link to={ROUTES.PROFILE} className={NAV_LINK_CLASS}>
                {user.name || user.email}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-700 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </nav>

            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 transition-colors duration-150 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 sm:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </>
        ) : (
          <nav className="flex items-center gap-3 text-sm" aria-label="Guest navigation">
            <Link
              to={ROUTES.LOGIN}
              className="rounded-lg px-3 py-1.5 font-medium text-slate-700 transition-colors duration-150 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            >
              Sign in
            </Link>
            <Link
              to={ROUTES.REGISTER}
              className="rounded-lg bg-gradient-to-r from-brand-600 to-brand-500 px-3.5 py-1.5 font-semibold text-white shadow-sm transition-shadow duration-150 hover:shadow-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            >
              Get started
            </Link>
          </nav>
        )}
      </div>

      {user && mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-slate-200/70 bg-white px-4 py-3 sm:hidden"
        >
          <div className="flex flex-col gap-2 text-sm">
            <Link
              to={ROUTES.EVENTS}
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            >
              Events
            </Link>
            <Link
              to={ROUTES.BOOKINGS}
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            >
              My Bookings
            </Link>
            {isAdmin && (
              <Link
                to={ROUTES.ADMIN}
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-medium text-brand-700 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Admin</span>
              </Link>
            )}
            <Link
              to={ROUTES.PROFILE}
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            >
              {user.name || user.email}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </nav>
      )}
    </header>
  )
}
