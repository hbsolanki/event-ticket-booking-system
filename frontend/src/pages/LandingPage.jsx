import {
  ArrowRight,
  CalendarCheck,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import { ROUTES } from '../constants.js'
import { useAuth } from '../hooks/useAuth.js'

const FEATURES = [
  {
    icon: Search,
    title: 'Smart event discovery',
    description:
      'Filter upcoming concerts, conferences, sports, and theatre by name, venue, category, date range, and ticket price.',
  },
  {
    icon: Ticket,
    title: 'Instant ticket booking',
    description:
      'Pick your ticket count with live total estimation and book in seconds with atomic server-side seat reservation.',
  },
  {
    icon: Users,
    title: 'Real-time seat availability',
    description:
      'Live seat counts, low-availability indicators, and automatic sold-out protection prevent overbooking.',
  },
  {
    icon: CalendarCheck,
    title: 'Booking management & cancellation',
    description:
      'View your full booking history, track confirmation status, and cancel upcoming bookings to restore seats.',
  },
  {
    icon: ShieldCheck,
    title: 'Admin event management',
    description:
      'Admins can create, edit, and delete events or add extra seat capacity from a dedicated management dashboard.',
  },
  {
    icon: Lock,
    title: 'Secure JWT authentication',
    description:
      'Protected routes, automatic token refresh, profile updates, and password management keep every account safe.',
  },
]

const STEPS = [
  {
    step: '01',
    title: 'Explore upcoming events',
    description: 'Search across categories, dates, and price ranges to find the experience you want.',
  },
  {
    step: '02',
    title: 'Reserve your seats',
    description: 'Select how many tickets you need and confirm with instant availability verification.',
  },
  {
    step: '03',
    title: 'Manage anytime',
    description: 'Access your bookings, check event details, or cancel before the event starts.',
  },
]

/** Public landing page showcasing EventHub features with auth-aware CTAs. */
export default function LandingPage() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-br from-brand-900 via-brand-700 to-brand-600 text-white">
          <div
            className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-brand-400/25 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-accent-400/25 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-100 ring-1 ring-white/20 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-accent-400" aria-hidden="true" />
                Live event ticketing platform
              </span>
              <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Discover unforgettable events and book seats in seconds.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-brand-100 sm:text-lg">
                From sold-out concerts and tech conferences to weekend sports and theatre — browse
                live seat availability, reserve tickets, and manage your bookings in one place.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                {user ? (
                  <>
                    <Link
                      to={ROUTES.EVENTS}
                      className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-display text-sm font-bold text-brand-700 shadow-lg transition hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span>Go to events</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={ROUTES.BOOKINGS}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 font-display text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      My Bookings
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to={ROUTES.REGISTER}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent-500 to-accent-400 px-6 py-3 font-display text-sm font-bold text-white shadow-lg transition hover:from-accent-600 hover:to-accent-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span>Get started</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={ROUTES.LOGIN}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 font-display text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      Sign in
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-2xl">
            <p className="font-display text-xs font-bold uppercase tracking-widest text-brand-600">
              Platform capabilities
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
              Everything you need from discovery to check-in
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Built for fast browsing, conflict-free seat reservations, and effortless self-service.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon
              return (
                <div
                  key={feature.title}
                  className="card-shadow card-shadow-hover rounded-2xl border border-slate-100 bg-white p-6 transition-all duration-200 hover:-translate-y-1"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-100 to-brand-50 text-brand-600 ring-1 ring-brand-200/70">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {feature.description}
                  </p>
                </div>
              )
            })}
          </div>
        </section>

        {/* How it works */}
        <section className="border-y border-slate-200/70 bg-white/70 backdrop-blur-sm">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="text-center max-w-2xl mx-auto">
              <p className="font-display text-xs font-bold uppercase tracking-widest text-brand-600">
                How it works
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-slate-900">
                Three steps to your next live experience
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {STEPS.map((item) => (
                <div
                  key={item.step}
                  className="card-shadow rounded-2xl border border-slate-100 bg-white p-6"
                >
                  <span className="font-display text-sm font-extrabold text-brand-600">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-700 via-brand-600 to-brand-500 px-6 py-12 text-white shadow-xl sm:px-12">
            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  Ready to reserve your next seat?
                </h2>
                <p className="mt-2 max-w-xl text-sm text-brand-100 sm:text-base">
                  Browse live upcoming events and lock in your tickets before they sell out.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                {user ? (
                  <Link
                    to={ROUTES.EVENTS}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-display text-sm font-bold text-brand-700 shadow-sm transition hover:bg-brand-50"
                  >
                    <span>Go to events</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to={ROUTES.REGISTER}
                      className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-display text-sm font-bold text-brand-700 shadow-sm transition hover:bg-brand-50"
                    >
                      <span>Get started</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={ROUTES.LOGIN}
                      className="inline-flex items-center rounded-xl border border-white/30 bg-white/10 px-5 py-3 font-display text-sm font-semibold text-white transition hover:bg-white/20"
                    >
                      Sign in
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/70 bg-white/80 py-6 text-center text-xs text-slate-500">
        EventHub — Event Ticket Booking System
      </footer>
    </div>
  )
}
