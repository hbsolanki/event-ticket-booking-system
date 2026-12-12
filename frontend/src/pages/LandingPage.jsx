import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Ticket,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import BrowserFrame from '../components/BrowserFrame.jsx'
import Navbar from '../components/Navbar.jsx'
import { ROUTES } from '../constants.js'
import { useAuth } from '../hooks/useAuth.js'

const GITHUB_URL =
  import.meta.env.VITE_GITHUB_URL || 'https://github.com/hbsolanki/event-ticket-booking-system'
const API_DOCS_URL =
  import.meta.env.VITE_API_DOCS_URL || 'http://localhost:8000/api/docs/'

const FEATURES = [
  {
    icon: Search,
    title: 'Discovery & filters',
    description:
      'Filter upcoming concerts, conferences, sports, and theatre by name, venue, category, date range, and price.',
  },
  {
    icon: Ticket,
    title: 'Instant booking',
    description:
      'Pick your ticket count with live total estimation and reserve seats atomically in seconds.',
  },
  {
    icon: CalendarCheck,
    title: 'Manage & cancel bookings',
    description:
      'Review confirmed and cancelled reservations in one place and cancel upcoming bookings to restore seats.',
  },
  {
    icon: Users,
    title: 'Live seat availability',
    description:
      'Real-time remaining seat counts, low-seat alerts, and automatic sold-out protection prevent overbooking.',
  },
  {
    icon: Lock,
    title: 'Secure JWT login',
    description:
      'Protected routes, automatic token refresh, profile updates, and password management keep accounts safe.',
  },
  {
    icon: ShieldCheck,
    title: 'Admin event management',
    description:
      'Admins can create, edit, and delete events or top up seat capacity from a dedicated console.',
  },
  {
    icon: BookOpen,
    title: 'OpenAPI & Swagger docs',
    description:
      'Fully documented REST endpoints validated with drf-spectacular and interactive Swagger UI.',
  },
]

const SHOWCASE_ROWS = [
  {
    eyebrow: 'Ticket reservation',
    title: 'Book seats with live total calculation',
    description:
      'Select your ticket quantity with instant seat-limit guards and transparent pricing before confirming.',
    src: '/screenshots/03-booking-modal.png',
    alt: 'EventHub booking modal showing ticket selector and estimated total',
    url: 'eventhub.app/events',
    reverse: false,
  },
  {
    eyebrow: 'Self-service history',
    title: 'Track and cancel upcoming reservations',
    description:
      'See confirmed and cancelled bookings at a glance and cancel before the event starts to release seats.',
    src: '/screenshots/04-my-bookings.png',
    alt: 'EventHub My Bookings page showing confirmed and cancelled booking cards',
    url: 'eventhub.app/my-bookings',
    reverse: true,
  },
  {
    eyebrow: 'Operations console',
    title: 'Manage events and seat capacity as an admin',
    description:
      'Create upcoming events, edit details, add extra seats safely, and delete cancelled listings.',
    src: '/screenshots/05-admin-events.png',
    alt: 'EventHub admin panel listing events with edit, add seats, and delete actions',
    url: 'eventhub.app/admin',
    reverse: false,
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

/** Public landing page showcasing EventHub with real product screenshots and auth-aware CTAs. */
export default function LandingPage() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-visible border-b border-slate-200/70 bg-gradient-to-br from-brand-900 via-brand-700 to-brand-600 text-white">
          <div
            className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-brand-400/25 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute top-12 right-0 h-80 w-80 rounded-full bg-accent-400/20 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-6xl px-4 pt-16 pb-6 sm:px-6 sm:pt-20">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-100 ring-1 ring-white/20 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-accent-400" aria-hidden="true" />
                Live event ticketing platform
              </span>
              <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                Discover unforgettable events and book seats in seconds.
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-brand-100 sm:text-lg">
                From concerts and tech conferences to sports and theatre — browse live seat
                availability, reserve tickets, and manage your bookings in one place.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                {user ? (
                  <>
                    <Link
                      to={ROUTES.EVENTS}
                      className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-display text-sm font-bold text-brand-700 shadow-lg transition-colors duration-150 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span>Go to events</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={ROUTES.BOOKINGS}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 font-display text-sm font-semibold text-white backdrop-blur-sm transition-colors duration-150 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      My Bookings
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to={ROUTES.REGISTER}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent-500 to-accent-400 px-6 py-3 font-display text-sm font-bold text-white shadow-lg transition-colors duration-150 hover:from-accent-600 hover:to-accent-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span>Get started</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={ROUTES.LOGIN}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 font-display text-sm font-semibold text-white backdrop-blur-sm transition-colors duration-150 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      Sign in
                    </Link>
                  </>
                )}
              </div>
            </div>

            <div className="relative z-10 mx-auto mt-12 max-w-5xl -mb-20 sm:-mb-28">
              <BrowserFrame
                src="/screenshots/01-events-dashboard.png"
                alt="EventHub upcoming events dashboard with search filters and event cards"
                url="eventhub.app/events"
                lazy={false}
                className="shadow-glow ring-1 ring-white/25"
              />
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-4 pt-32 pb-16 sm:px-6 sm:pt-40 sm:pb-20">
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

        {/* See it in action */}
        <section className="border-y border-slate-200/70 bg-white/75 backdrop-blur-sm">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="max-w-2xl">
              <p className="font-display text-xs font-bold uppercase tracking-widest text-brand-600">
                See it in action
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
                Designed for attendees and organizers alike
              </h2>
            </div>

            <div className="mt-12 space-y-16">
              {SHOWCASE_ROWS.map((row) => (
                <div
                  key={row.title}
                  className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12"
                >
                  <div className={row.reverse ? 'lg:order-2' : ''}>
                    <p className="font-display text-xs font-bold uppercase tracking-widest text-brand-600">
                      {row.eyebrow}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-bold text-slate-900">
                      {row.title}
                    </h3>
                    <p className="mt-3 text-base leading-relaxed text-slate-600">
                      {row.description}
                    </p>
                  </div>
                  <div className={row.reverse ? 'lg:order-1' : ''}>
                    <BrowserFrame src={row.src} alt={row.alt} url={row.url} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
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
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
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
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-display text-sm font-bold text-brand-700 shadow-sm transition-colors duration-150 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <span>Go to events</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to={ROUTES.REGISTER}
                      className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-display text-sm font-bold text-brand-700 shadow-sm transition-colors duration-150 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <span>Get started</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={ROUTES.LOGIN}
                      className="inline-flex items-center rounded-xl border border-white/30 bg-white/10 px-5 py-3 font-display text-sm font-semibold text-white transition-colors duration-150 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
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

      <footer className="border-t border-slate-200/70 bg-white/85 py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-slate-600 sm:flex-row sm:px-6">
          <span>EventHub — Event Ticket Booking System</span>
          <div className="flex items-center gap-5">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-slate-700 transition-colors duration-150 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 rounded"
            >
              GitHub
            </a>
            <a
              href={API_DOCS_URL}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-slate-700 transition-colors duration-150 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 rounded"
            >
              API Docs
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
