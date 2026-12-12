# Event Ticket Booking System

A full-stack event discovery, ticket booking, and event management platform built with Django 5, Django REST Framework, PostgreSQL, React 19, and Tailwind CSS v4 using strict Test-Driven Development.

[![Backend CI](https://github.com/hbsolanki/event-ticket-booking-system/actions/workflows/backend.yml/badge.svg)](https://github.com/hbsolanki/event-ticket-booking-system/actions/workflows/backend.yml)
[![Frontend CI](https://github.com/hbsolanki/event-ticket-booking-system/actions/workflows/frontend.yml/badge.svg)](https://github.com/hbsolanki/event-ticket-booking-system/actions/workflows/frontend.yml)
![Python 3.12](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![Django 5.2](https://img.shields.io/badge/Django-5.2-092E20?logo=django&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)

**[Live app](https://frontend-lime-eight-75.vercel.app)** · **[API docs (Swagger)](https://event-ticket-booking-api-5x8g.onrender.com/api/docs/)** · **[Backend](https://event-ticket-booking-api-5x8g.onrender.com)**

---

![Events Dashboard](docs/screenshots/01-events-dashboard.png)

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/03-booking-modal.png" alt="Ticket booking modal with quantity selector and live total" />
      <p align="center"><em>Booking modal with live total calculation</em></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/04-my-bookings.png" alt="My Bookings page showing confirmed and cancelled bookings" />
      <p align="center"><em>My Bookings with status badges and cancellation</em></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/05-admin-events.png" alt="Admin event management console" />
      <p align="center"><em>Admin console: create, edit, delete, and add seats</em></p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/07-events-mobile.png" alt="Mobile responsive events dashboard" />
      <p align="center"><em>Responsive mobile view (390x844)</em></p>
    </td>
  </tr>
</table>

---

## Live Demo

- **Live app:** https://frontend-lime-eight-75.vercel.app
- **API docs (Swagger):** https://event-ticket-booking-api-5x8g.onrender.com/api/docs/
- **Backend:** https://event-ticket-booking-api-5x8g.onrender.com

| Role | Email | Password (`seed_demo` defaults) |
| --- | --- | --- |
| Admin | `admin@example.com` | `AdminDemo123!` |
| User | `user@example.com` | `UserDemo123!` |

> Hosted on free tiers: Render (backend and PostgreSQL) sleeps when idle, so the first request after a quiet period can take about a minute. The free database also expires after a limited time.

---

## Assessment Checklist

| Requirement | Status | Where It Lives |
| --- | --- | --- |
| JWT authentication (register, login, refresh, `/me`, roles) | Done | [backend/apps/users/](backend/apps/users/) |
| All 10+ REST endpoints with OpenAPI schema | Done | [API Reference](#api-reference) |
| Unique event code (trimmed, uppercased, DB constraint) | Done | [backend/apps/events/models.py](backend/apps/events/models.py) |
| Ticket count validation (`int >= 1`, not `bool`, `<= seats_available`) | Done | [backend/apps/bookings/services.py](backend/apps/bookings/services.py) |
| Block booking, cancelling, or adding seats for started events | Done | [Business Rules](#business-rules) |
| Booking record with price snapshot (`total_price`) | Done | [backend/apps/bookings/services.py](backend/apps/bookings/services.py) |
| Cancellation rules (owner-only, not already cancelled, restores seats) | Done | [backend/apps/bookings/services.py](backend/apps/bookings/services.py) |
| React + Tailwind SPA | Done | [frontend/](frontend/) |
| Search & multi-criteria filtering | Done | [backend/apps/events/filters.py](backend/apps/events/filters.py) |
| Booking modal with ticket count & disabled states | Done | [frontend/src/components/BookingModal.jsx](frontend/src/components/BookingModal.jsx) |
| My Bookings with confirmation-guarded cancel | Done | [frontend/src/pages/MyBookingsPage.jsx](frontend/src/pages/MyBookingsPage.jsx) |
| Admin UI (CRUD + add seats) | Done | [frontend/src/pages/AdminEventsPage.jsx](frontend/src/pages/AdminEventsPage.jsx) |
| Strict Red-Green-Refactor TDD git history | Done | [Git Workflow](#git-workflow) |
| AI co-author trailers on AI-assisted commits | Done | [Git Workflow](#git-workflow) |
| "My AI Usage" section | Done | [My AI Usage](#my-ai-usage) |
| `prompts/` folder with raw chat exports | Planned | `prompts/` (to be added in final export) |
| Test & coverage report | Done | [Test Report](#test-report) |
| Live deployment (Render + Vercel) | Done | [Live app](https://frontend-lime-eight-75.vercel.app) · [Backend](https://event-ticket-booking-api-5x8g.onrender.com) |

---

## Quick Start

```bash
git clone https://github.com/hbsolanki/event-ticket-booking-system.git && cd event-ticket-booking-system
cd backend && python -m venv .venv && source .venv/bin/activate && pip install -r requirements/dev.txt && cp .env.example .env
python manage.py migrate && python manage.py seed_demo && python manage.py runserver 8000
# In a second terminal:
cd frontend && cp .env.example .env && npm install && npm run dev -- --host localhost --port 5173
```

Open `http://localhost:5173` (or Swagger UI at `http://localhost:8000/api/docs/`).

| Role | Email | Password (default from `seed_demo`) |
| --- | --- | --- |
| Admin | `admin@example.com` | `AdminDemo123!` |
| User | `user@example.com` | `UserDemo123!` |

---

## Features

**User features**
- Register, log in with JWT, view/update profile name, and change password.
- Browse upcoming events with pagination, search, and filters (`name`, `venue`, `category`, date range, price range).
- Book tickets with live price calculation, sold-out/started guards, and view or cancel bookings in **My Bookings**.

**Admin features**
- Create, update, and delete events through a dedicated `/admin` console.
- Add seats to upcoming events via `/api/events/{id}/add-seats` (`seats_available` is protected from accidental overwrites on `PUT`).
- Seed demo accounts and 8 upcoming events idempotently with `python manage.py seed_demo`.

---

## Tech Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Backend framework | Django 5.2 + Django REST Framework | Rapid REST APIs, ORM constraints, clean serializer/view separation |
| Auth | `djangorestframework-simplejwt` | Stateless JWT access/refresh tokens with customizable lifetimes |
| Filtering & Docs | `django-filter` + `drf-spectacular` | Declarative query validation and live OpenAPI 3 / Swagger UI |
| Database | PostgreSQL 16 (SQLite fallback locally) | Row-level locking (`select_for_update`) and `CheckConstraint` integrity |
| Frontend | React 19 + Vite 8 + React Router 7 | Fast SPA bundling, protected/admin routes, clean hooks architecture |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) | Design tokens in `index.css` (`Plus Jakarta Sans`, `Inter`, brand palette) |
| Testing & Lint | `pytest` + `ruff` / `vitest` + `oxlint` | Branch coverage on backend, RTL + userEvent on frontend |

---

## Architecture

```text
event_ticket_booking/
├── .github/workflows/      # backend.yml (Postgres 16) & frontend.yml CI
├── backend/
│   ├── apps/
│   │   ├── users/          # Custom User model, JWT auth, profile & password
│   │   ├── events/         # Event CRUD, search filters, add_seats, seed_demo
│   │   └── bookings/       # Booking model, atomic book/cancel services
│   ├── common/             # TimeStampedModel, IsAdminRole, pagination, validators, exception handler
│   └── config/             # Split settings (base, dev, prod) & root URLs
├── docs/screenshots/       # Product & documentation screenshots
├── frontend/
│   └── src/
│       ├── api/            # Axios client + single-flight refresh interceptor & API modules
│       ├── components/     # Reusable UI, modals, forms, cards, ErrorBoundary
│       ├── context/        # AuthContext & AuthProvider
│       ├── hooks/          # useEvents, useMyBookings, useAdminEvents, focus trap
│       ├── pages/          # Landing, Events, Login, Register, MyBookings, Profile, AdminEvents
│       ├── routes/         # AppRoutes, ProtectedRoute, AdminRoute
│       └── utils/          # formatters, bookingRules
├── scripts/                # One-off Playwright screenshot capture script
└── docker-compose.yml      # Local PostgreSQL 16 service
```

<details>
<summary><strong>Service layer with thin views</strong></summary>

Views handle HTTP concerns only (permissions, serializer validation, status codes, pagination). Business rules live in `services.py` (`register_user`, `update_profile`, `change_password`, `add_seats`, `book_tickets`, `cancel_booking`) and read queries live in `selectors.py` (`get_upcoming_events`, `search_upcoming_events`, `get_user_bookings`).

</details>

<details>
<summary><strong>Custom User model with role</strong></summary>

`apps.users.models.User` extends `AbstractBaseUser` and `PermissionsMixin`, uses `email` as `USERNAME_FIELD` (no `username`), and defines `role` (`"user"` | `"admin"`, defaulting to `"user"`) plus an `is_admin` property. Client registration ignores any submitted `role` field.

</details>

<details>
<summary><strong>Domain exceptions mapped by one table-driven handler</strong></summary>

Services raise domain exceptions (`BookingError`, `EventError`, `UserError` subclasses). `common.exceptions.custom_exception_handler` uses a single `EXCEPTION_MAP` dictionary mapping each exception class to `(HTTP status, response key)` instead of `if/elif` chains in views.

</details>

<details>
<summary><strong>select_for_update + transaction.atomic (PostgreSQL vs SQLite)</strong></summary>

`book_tickets`, `cancel_booking`, and `add_seats` wrap seat mutations in `transaction.atomic()` and lock rows with `select_for_update()`. **Honest caveat:** true row-level locking protects against concurrent overselling only on PostgreSQL; SQLite uses file-level locking and ignores `FOR UPDATE`.

</details>

<details>
<summary><strong>Price snapshot on Booking</strong></summary>

`Booking.total_price` stores `event.ticket_price * tickets` at booking time, so later event price updates never retroactively change existing booking totals.

</details>

<details>
<summary><strong>seats_available protected on PUT and updated only via add-seats</strong></summary>

`EventSerializer` marks `seats_available` read-only when `self.instance is not None` (`PUT /api/events/{id}`). Seat capacity increases only through `POST /api/events/{id}/add-seats`, preventing admins from accidentally resetting live inventory while editing event details.

</details>

<details>
<summary><strong>django-filter search on the upcoming selector</strong></summary>

`search_upcoming_events(params)` starts from `get_upcoming_events()` (`starts_at > now`), then applies `EventSearchFilter` (`name`, `venue`, `category`, `date_from`, `date_to`, `min_price`, `max_price`). Cross-field checks (`date_from > date_to`, `min_price > max_price`) run inside `FilterSet.form.clean()` and return HTTP 400.

</details>

<details>
<summary><strong>JWT with single-flight refresh interceptor</strong></summary>

`frontend/src/api/client.js` attaches `Authorization: Bearer <access>` on every request. When a 401 occurs (outside `/auth/login`, `/auth/register`, `/auth/refresh`), a shared `refreshPromise` ensures multiple concurrent 401s trigger only one `POST /api/auth/refresh` call before retrying queued requests or clearing tokens.

</details>

<details>
<summary><strong>Why GET /api/auth/me instead of decoding the JWT</strong></summary>

The frontend calls `GET /api/auth/me` on mount to hydrate user state (`id`, `email`, `name`, `role`) instead of trusting client-decoded JWT claims. This guarantees fresh profile data (such as an updated `name` or `role`) and validates that the session is still accepted by the backend.

</details>

---

## API Reference

Generated from `python manage.py spectacular --file /tmp/schema.yml --validate` (0 errors, 0 warnings). Interactive docs: **[Swagger UI](https://event-ticket-booking-api-5x8g.onrender.com/api/docs/)**.

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user (`role` always `"user"`) |
| `POST` | `/api/auth/login` | Public | Obtain JWT `access` and `refresh` tokens |
| `POST` | `/api/auth/refresh` | Public | Refresh JWT `access` token |
| `GET` | `/api/auth/me` | Authenticated | Get current user profile (`id`, `email`, `name`, `role`) |
| `PATCH` | `/api/auth/me` | Authenticated | Update current user `name` (trimmed, validated) |
| `POST` | `/api/auth/change-password` | Authenticated | Verify `current_password` and set `new_password` |
| `GET` | `/api/events` | Authenticated | List upcoming events (paginated, `starts_at` asc) |
| `POST` | `/api/events` | Admin | Create an event |
| `GET` | `/api/events/{id}` | Authenticated | Retrieve event details |
| `PUT` | `/api/events/{id}` | Admin | Update event (`seats_available` ignored) |
| `DELETE` | `/api/events/{id}` | Admin | Delete an event |
| `POST` | `/api/events/{id}/add-seats` | Admin | Atomically add seats to an upcoming event |
| `GET` | `/api/events/search` | Authenticated | Search & filter upcoming events |
| `POST` | `/api/events/{event_id}/book` | Authenticated | Book tickets atomically with price snapshot |
| `GET` | `/api/bookings/me` | Authenticated | List current user's bookings (newest first) |
| `POST` | `/api/bookings/{booking_id}/cancel` | Owner | Cancel booking and restore seats |
| `GET` | `/api/schema/` | Public | OpenAPI 3 YAML/JSON schema |

---

## Business Rules

| Rule | Where Enforced | Test Proving It |
| --- | --- | --- |
| Unique, trimmed, uppercased event `code` | `Event.code` & `EventSerializer` | `test_models.py`, `test_event_create_api.py` |
| Non-negative price & `tickets >= 1` DB constraints | `Event` & `Booking` `CheckConstraint` | `apps/events/tests/test_models.py`, `apps/bookings/tests/test_models.py` |
| Reject `bool`, `float`, `str`, `0`, `< 0` for tickets/seats | `common/validators.py` | `test_services.py`, `test_add_seats_service.py` |
| Cannot book, cancel, or add seats after `starts_at` | `book_tickets`, `cancel_booking`, `add_seats` | `test_services.py`, `test_cancel_service.py`, `test_add_seats_service.py` |
| Cannot oversell `seats_available` | `book_tickets` (`select_for_update`) | `apps/bookings/tests/test_services.py` |
| Price snapshot saved at booking time | `book_tickets` (`total_price`) | `apps/bookings/tests/test_services.py` |
| Only booking owner can cancel (even admins rejected) | `cancel_booking` (`NotBookingOwner`) | `apps/bookings/tests/test_cancel_service.py`, `test_cancel_api.py` |
| Cannot cancel twice; seats restored once | `cancel_booking` (`BookingAlreadyCancelled`) | `apps/bookings/tests/test_cancel_service.py` |
| Only `"user"` role on public registration | `RegisterSerializer` / `register_user` | `apps/users/tests/test_register_api.py` |
| Past events excluded from list & search | `get_upcoming_events` selector | `test_event_list_api.py`, `test_event_search_api.py` |

---

## Full Local Setup

### Backend (PostgreSQL via Docker — recommended)

```bash
docker compose up -d
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements/dev.txt
cp .env.example .env
# Uncomment DATABASE_URL=postgres://postgres:postgres@localhost:5432/event_booking in backend/.env
python manage.py migrate
python manage.py seed_demo
python manage.py runserver 8000
```

### Backend (without Docker — SQLite fallback)

If `DATABASE_URL` is unset in `backend/.env`, Django automatically falls back to `backend/db.sqlite3` (file-based SQLite). Run the same commands above without `docker compose up -d`.

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev -- --host localhost --port 5173
```

> **CORS note:** `CORS_ALLOWED_ORIGINS` defaults to `http://localhost:5173`. Always open `http://localhost:5173` (not `127.0.0.1:5173`) locally so browser origin headers match.

### Environment Variables

| File | Variable | Purpose |
| --- | --- | --- |
| `backend/.env` | `DJANGO_SETTINGS_MODULE` | Settings module (`config.settings.dev` or `config.settings.prod`) |
| `backend/.env` | `SECRET_KEY` | Django cryptographic signing key |
| `backend/.env` | `DEBUG` | `True` locally, `False` in production |
| `backend/.env` | `ALLOWED_HOSTS` | Comma-separated hostnames |
| `backend/.env` | `DATABASE_URL` | PostgreSQL DSN (falls back to SQLite if unset) |
| `backend/.env` | `JWT_ACCESS_TOKEN_LIFETIME_MINUTES` | Access token TTL (default `30`) |
| `backend/.env` | `JWT_REFRESH_TOKEN_LIFETIME_DAYS` | Refresh token TTL (default `1` in settings, `7` in `.env.example`) |
| `backend/.env` | `CORS_ALLOWED_ORIGINS` | Allowed frontend origins |
| `backend/.env` | `DEMO_ADMIN_PASSWORD` / `DEMO_USER_PASSWORD` | Passwords used by `seed_demo` |
| `frontend/.env` | `VITE_API_BASE_URL` | Backend API base URL (e.g. `http://localhost:8000/api`) |

---

## Testing

```bash
# Backend lint + format check + tests with branch coverage
cd backend && ruff check . && ruff format --check . && pytest

# Frontend lint + tests with v8 coverage
cd frontend && npm run lint && npm run test:coverage
```

### Test Report

- **Backend (`pytest`):** `176 passed, 126 warnings in 48.20s` — **100% coverage** (`595` statements, `48` branches, `0` missed across `apps/` and `common/`). All 126 warnings are third-party `factory_boy` `DeprecationWarning`s (`UserFactory._after_postgeneration`).
- **Frontend (`npm run test:coverage`):** `33` test files passed (`33`), `139` tests passed (`139`).
  - **Coverage (`All files`):** `96.2%` Statements · `90.1%` Branches · `95.21%` Functions · `96.11%` Lines.
  - **Uncovered lines:** Mobile menu drawer toggle/links in `Navbar.jsx` (lines 121–145), error/modal edge branches in `AdminEventsPage.jsx` and `useAdminEvents.js`, token-refresh edge branches in `client.js` (lines 43–54, 69), and defensive catch/empty-guard branches in `ProfilePage.jsx`, `EventsPage.jsx`, `EventForm.jsx`, and `AuthContext.jsx`.

---

## Git Workflow

- Every feature was built on its own `feature/*`, `fix/*`, `refactor/*`, or `chore/*` branch and merged with `--no-ff`.
- **Full commit history lives on `dev`**; `main` holds the clean squashed release (after final repo packaging).
- **Real Red-Green-Refactor example (`feature/profile-backend`):**
  1. `6431f75` — `test: add failing tests for profile update and password change` (**RED**)
  2. `e7993d9` — `feat: add profile update and change-password endpoints` (**GREEN**)
  3. `83be9e7` — `refactor: tidy profile and password change modules` (**REFACTOR**)
- **Separate test-fix commits:** When a RED test had an overly broad selector after UI changes (e.g. `1e8bcf2`, `e9bf449`, `929d63a`), the fix was committed separately *before* GREEN rather than editing tests silently inside a GREEN commit.
- **Co-author rule:** AI-assisted commits carry `Co-authored-by: Antigravity <antigravity@users.noreply.github.com>`.

---

## CI/CD and Deployment

- **Backend CI (`.github/workflows/backend.yml`):** Runs on every push and PR on `ubuntu-latest` with Python 3.12 and a `postgres:16` service container. Executes `ruff check .`, `ruff format --check .`, `pytest --cov --cov-branch --cov-report=term-missing --cov-report=xml`, and uploads `coverage.xml`.
- **Frontend CI (`.github/workflows/frontend.yml`):** Runs on every push and PR with Node 20. Executes `npm ci`, `npm run lint` (`oxlint`), `npm run test:coverage`, and `npm run build`.
- **Deploy targets:**
  - **Backend (Render via `render.yaml` Blueprint):** Uses `backend/build.sh` + `gunicorn` + `whitenoise` + Render PostgreSQL. Needs env vars: `PYTHON_VERSION`, `DJANGO_SETTINGS_MODULE`, `DEBUG`, `SECRET_KEY`, `ALLOWED_HOSTS`, `DATABASE_URL`, `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS`.
  - **Frontend (Vercel with `frontend/vercel.json` SPA routing):** Root directory `frontend`. Needs env var: `VITE_API_BASE_URL`.

---

## My AI Usage

### Tools Used
- **Antigravity:** Code generation, TDD test authoring, refactoring, screenshot capture script, and commit execution across backend and frontend branches.
- **Claude:** Architecture planning, writing phase-by-phase TDD prompts, reviewing diffs/test reports, and assisting with landing page styling.

### How AI Was Used (Real Examples)
- **One prompt per TDD phase:** Enforced strict `RED` (tests only), `GREEN` (minimal implementation, no test edits), and `REFACTOR` (cleanup, constants, docstrings, type hints) boundaries on every feature branch.
- **Boilerplate & automation:** Scaffolded Django split settings, `drf-spectacular` annotations, `vitest` setup, and the one-off Playwright script in [scripts/capture-screenshots.mjs](scripts/capture-screenshots.mjs).
- **Debugging:** Diagnosed the booking-cancel white screen and OpenAPI schema warnings.

### Problems AI Got Wrong & How I Fixed Them
1. **Python 3.14 vs Django 5.1 Swagger crash:** `drf-spectacular` / Django 5.1 hit compatibility issues on Python 3.14; upgraded the constraint to `django>=5.2,<5.3` in [backend/requirements/base.txt](backend/requirements/base.txt).
2. **White page after booking cancellation:** Frontend tests mocked `cancelBooking` returning a nested `event` object, whereas `POST /api/bookings/{id}/cancel` returns `event` as an integer ID. Reproduced with the real API shape in `fix/cancel-white-page` (`fe79163` -> `c1e764e`) and preserved existing event details + added `ErrorBoundary`.
3. **Ambiguous test queries after UI updates:** Adding the profile link (containing `"admin"` in `admin@example.com`) and formatted timestamps broke loose `/admin/i` and `"30"` queries; tightened them in standalone `test:` commits (`1e8bcf2`, `e9bf449`, `929d63a`).
4. **Route shift for landing page:** Moving the events dashboard from `/` to `/events` broke older tests asserting on `/`; updated route tests alongside the landing page redesign (`0c10a4b`).

### What I Reviewed & Reflection
- I reviewed every phase output, rejected silent test edits during GREEN, verified real API shapes against the running Django server, and audited commit history and coverage tables before merging.
- **Reflection:** AI dramatically accelerated boilerplate, test coverage, and repetitive UI wiring, but required strict phase gates and real end-to-end verification—especially where mocked frontend responses diverged from real backend payloads.
- Raw, unedited chat exports will be archived in [`prompts/`](prompts/).

---

## Known Limitations & Future Work

- **Refresh tokens after password change:** Existing refresh tokens remain valid until expiry (no token blacklist enabled yet).
- **JWT storage in `localStorage`:** Convenient for SPA + cross-origin API, but vulnerable to XSS compared to `httpOnly` cookies.
- **No soft delete on events:** The spec requires real `DELETE`, and soft-deleted rows would conflict with the unique `code` constraint.
- **Cascade delete on events:** Deleting an event cascades to its `Booking` records.
- **No email verification or password reset:** Registration activates accounts immediately.
- **`select_for_update` requires PostgreSQL:** Local SQLite fallback does not provide row-level locking.

---

## Author

**Hardik Solanki** — [GitHub (@hbsolanki)](https://github.com/hbsolanki) · [LinkedIn](https://www.linkedin.com/in/hbsolanki/) · [hbsolanki0524@gmail.com](mailto:hbsolanki0524@gmail.com)
