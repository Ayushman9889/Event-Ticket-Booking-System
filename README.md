# 🎟️ TicketHub: Event Ticket Booking System

A full-stack event ticketing app. Users browse, search and sort upcoming concerts, conferences, sports and theatre events, then book tickets and keep scannable QR e-tickets. Admins manage the catalogue and seat inventory and follow sales on a box-office dashboard.

The UI uses a cinematic **"box office noir"** design: cinema-black surfaces, one Netflix-style red, condensed *Bebas Neue* display type, and event cards drawn as **printed tickets**, with barcode stubs, perforated tear lines, notches and outlined poster lettering.

It was built **test-first** (Red → Green → Refactor), and the commit history shows each step.

| | |
|---|---|
| **Backend** | Node.js · TypeScript · Express 5 · Prisma ORM · SQLite · Zod · JWT · bcrypt |
| **Frontend** | React 19 · TypeScript · Vite · Tailwind CSS v4 (CSS-variable design tokens) · React Router · TanStack Query · qrcode.react |
| **Testing** | Vitest · Supertest · React Testing Library · user-event · v8 coverage |
| **Tooling** | GitHub Actions CI · Prisma migrations via `db push` · idempotent seed |

**Results:** 195 automated tests. Backend coverage is 99.7% of lines and 92.5% of branches; frontend coverage is about 85% of lines. See [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

### 🎬 Demo video

**[Watch the 4-minute narrated demo](docs/demo/tickethub-demo.mp4)**. It walks through the user flow and the admin box office, then explains the frontend and backend architecture, the concurrency-safe booking logic and the TDD process. A transcript is in [docs/demo/NARRATION.md](docs/demo/NARRATION.md). *(The video was recorded with the previous cream theme; the features and architecture are unchanged.)*

---

## Table of contents

1. [Features](#features)
2. [Screenshots](#screenshots)
3. [Getting started](#getting-started)
4. [Running the tests](#running-the-tests)
5. [API reference](#api-reference)
6. [Architecture](#architecture)
7. [How the business rules are enforced](#how-the-business-rules-are-enforced)
8. [TDD workflow](#tdd-workflow)
9. [Design decisions & trade-offs](#design-decisions--trade-offs)
10. [My AI Usage](#my-ai-usage)

---

## Features

**For everyone**
- Register and log in with JWT-based authentication. The session persists across page reloads, and the app signs you out automatically when the token expires.
- A dashboard of upcoming events, soonest first, with **sorting** by date, price (both directions) or name.
- Search and filters:
  - free-text search across name, venue and code (debounced; press `/` to focus the search box)
  - category chips
  - a date range
  - a price range
- Event cards show the date, venue, price and seats left, warn when only a few seats remain, and show a sold-out state.
- The **Book** button opens a dialog with a ticket-count stepper and a live total. It is **disabled when the event is sold out or has already started**.
- An **event details page** with the full description, a countdown ("Starts in 6 days"), **Add to calendar** (`.ics` download) and **Copy link**.
- **My Bookings** shows your stats, your upcoming bookings and your history. A **Cancel** button (with a confirmation step) appears only on bookings that can still be cancelled.
- **QR e-tickets:** every confirmed booking has a printable e-ticket with a QR code (`TICKETHUB:<booking>:<event code>:<tickets>`) for scanning at the door. A cancelled booking's ticket is shown as void.

**For admins**
- A **box-office dashboard**: revenue, tickets sold, confirmed vs cancelled bookings, and the top 5 events by revenue with occupancy bars. It is backed by `GET /api/admin/stats`.
- Create, edit and delete events. Validation errors are shown next to each field, and duplicate event codes produce a clear error.
- Add seats to an event.
- See an overview of all events, past ones included.

**Design & UX**
- **Box office noir theme:** near-black surfaces (`#0B0B0B`), a single signal red (`#E50914`) and a deeper "ticket paper" red with a subtle grain texture. It is dark-only, by design.
- **Tickets as UI:** each event card is a printed ticket, with a barcode stub (generated deterministically from the event code), a perforated tear line with notches, poster-style artwork (a category icon over outlined display lettering) and a tear-off price stub. Red and black tickets alternate in the grid, like a printed set.
- **Netflix-style billboard:** the next bookable event is featured at the top of the dashboard, with **Book now** and **More info**.
- **E-ticket:** a black ticket with red display type, vertical edge text, a barcode and a QR stub behind a dashed perforation.
- **Typography:** *Bebas Neue* (condensed display; the last word of each title is outlined), *Inter* (body) and *JetBrains Mono* (ticket codes and labels).
- Responsive on phone, tablet and desktop.

## Screenshots

| Login | Dashboard: featured billboard |
|---|---|
| ![Login](docs/screenshots/01-login.png) | ![Dashboard](docs/screenshots/02-dashboard.png) |

| Ticket grid | Search, sort & filters |
|---|---|
| ![Ticket grid](docs/screenshots/03-ticket-grid.png) | ![Search](docs/screenshots/04-search-sort-filters.png) |

| Event details | Booking dialog |
|---|---|
| ![Event details](docs/screenshots/05-event-details.png) | ![Booking](docs/screenshots/06-booking-dialog.png) |

| Booking confirmed | My bookings |
|---|---|
| ![Booked](docs/screenshots/07-booking-success.png) | ![My bookings](docs/screenshots/08-my-bookings.png) |

| QR e-ticket | Cancel confirmation |
|---|---|
| ![E-ticket](docs/screenshots/09-e-ticket.png) | ![Cancel](docs/screenshots/10-cancel-confirm.png) |

| Admin box office | Duplicate event code error |
|---|---|
| ![Admin](docs/screenshots/11-admin-box-office.png) | ![Duplicate](docs/screenshots/12-admin-duplicate-code.png) |

<p align="center">
  <img src="docs/screenshots/13-mobile-dashboard.png" alt="Mobile dashboard" width="260">
  <img src="docs/screenshots/14-mobile-tickets.png" alt="Mobile ticket grid" width="260">
</p>

## Getting started

### Prerequisites
- **Node.js 22+** and npm
- Nothing else. The database is a local SQLite file, so you don't need Docker or a database server.

### Quick start (one command)

```bash
npm run setup
```

```bash
npm run dev
```

`npm run setup` installs all dependencies, creates `backend/.env` from `.env.example`, builds the database schema and seeds sample data. `npm run dev` starts both apps:

- Frontend: <http://localhost:5173>
- API: <http://localhost:4000/api/health>

### Demo accounts (created by the seed)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@tickethub.dev` | `Admin@12345` |
| User | `demo@tickethub.dev` | `Demo@12345` |

You can also register a new account from the UI. Registration always creates a regular user; admins come only from the seed (configurable through `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`).

### Manual setup (backend and frontend separately)

**Backend**

```bash
cd backend
npm install
cp .env.example .env
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

The last command serves the API at http://localhost:4000.

**Frontend** (in a second terminal)

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at http://localhost:5173. In development, Vite proxies `/api` to `localhost:4000`. To point the frontend at an API on another host, set `VITE_API_URL`.

### Environment variables (`backend/.env`)

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | `file:./dev.db` | SQLite file. Switch the Prisma provider to use PostgreSQL. |
| `JWT_SECRET` | – | Secret used to sign tokens (**change in production**) |
| `JWT_EXPIRES_IN` | `1d` | Token lifetime |
| `PORT` | `4000` | API port |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed browser origin |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | see `.env.example` | Admin account created by the seed |

## Running the tests

```bash
npm test
```

```bash
npm run test:coverage
```

The first command runs both suites; the second adds coverage reports. To run one suite on its own:

```bash
cd backend && npm test
```

```bash
cd frontend && npm test
```

- **Backend integration tests** drive the real Express app through Supertest, against a separate SQLite database (`.env.test`). The tables are cleared before each test. A controllable clock is injected to test the "event already started" rules.
- **Backend unit tests** exercise `AuthService`, `EventService` and `BookingService` against in-memory repository fakes. They include the lost-race paths of the atomic seat operations.
- **Frontend tests** cover the bookability rules, the event card states, the booking dialog, login and registration, My Bookings, dashboard search and filters, the admin console, the route guards and the API client.

The latest results are in **[docs/TEST_REPORT.md](docs/TEST_REPORT.md)**.

## API reference

All endpoints except register and login need an `Authorization: Bearer <token>` header.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | `{ name, email, password }` → `{ token, user }` |
| POST | `/api/auth/login` | Public | `{ email, password }` → `{ token, user }` |
| GET | `/api/auth/me` | User | Current user profile |
| GET | `/api/events` | User | Upcoming events, soonest first (`?includePast=true` lists all) |
| GET | `/api/events/search` | User | Query parameters: `q`, `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice`, `includePast`, `sort` (`date`, `price-asc`, `price-desc` or `name`) |
| GET | `/api/events/:id` | User | One event |
| POST | `/api/events` | **Admin** | Create an event |
| PUT | `/api/events/:id` | **Admin** | Partial update |
| DELETE | `/api/events/:id` | **Admin** | Delete (204) |
| POST | `/api/events/:id/add-seats` | **Admin** | `{ "seats": 50 }` |
| POST | `/api/events/:id/book` | User | `{ "tickets": 2 }` → booking (201) |
| GET | `/api/bookings/me` | User | My bookings, newest first, with event details |
| GET | `/api/bookings/:id` | Owner | One booking, used by the e-ticket page (404 for anyone else, so booking ids aren't revealed) |
| POST | `/api/bookings/:id/cancel` | Owner | Cancel a booking |
| GET | `/api/admin/stats` | **Admin** | Revenue, tickets sold, booking counts, top 5 events by revenue with occupancy |

**Event fields:**

```json
{
  "id": "…",
  "code": "ROCK-2027",
  "name": "…",
  "description": "…",
  "venue": "…",
  "category": "concert",
  "startsAt": "2027-01-20T19:00:00.000Z",
  "price": 49.99,
  "seatsAvailable": 200
}
```

`category` is one of `concert | conference | sports | theatre | comedy | festival | workshop | other`.

**Booking fields:**

```json
{
  "id": "…",
  "tickets": 2,
  "totalPrice": 99.98,
  "status": "confirmed",
  "bookedAt": "…",
  "cancelledAt": null,
  "event": { "…": "…" }
}
```

`status` is either `confirmed` or `cancelled`.

**Errors** always use this shape, with a stable machine-readable `code`:

```json
{
  "error": {
    "code": "NOT_ENOUGH_SEATS",
    "message": "Only 3 seat(s) left for this event"
  }
}
```

| Status | Codes |
|---|---|
| 400 | `VALIDATION_ERROR` (with per-field `details`), `INVALID_JSON` |
| 401 | `UNAUTHORIZED`, `INVALID_CREDENTIALS` |
| 403 | `FORBIDDEN` (not an admin, or not the booking's owner) |
| 404 | `NOT_FOUND` |
| 409 | `EMAIL_TAKEN`, `DUPLICATE_EVENT_CODE`, `ALREADY_CANCELLED` |
| 422 | `NOT_ENOUGH_SEATS`, `EVENT_STARTED` |

## Architecture

```
.
├── backend/
│   ├── prisma/schema.prisma        # User, Event, Booking
│   ├── src/
│   │   ├── app.ts                  # Express app factory (no listen → testable)
│   │   ├── container.ts            # Composition root: wires implementations into services
│   │   ├── admin/                  # sales stats: repository (aggregates), service, routes
│   │   ├── auth/                   # schemas, service, JWT token service, bcrypt hasher, user repository, routes
│   │   ├── events/                 # schemas, service, repository, mapper (cents → price), routes
│   │   ├── bookings/               # schemas, service, repository (atomic ops), mapper, routes
│   │   ├── middleware/             # authenticate / requireAdmin, error handler
│   │   ├── shared/                 # error hierarchy, Clock, money helpers, Zod parsing
│   │   └── db/                     # Prisma client, seed
│   └── tests/{integration,unit,helpers}
├── frontend/
│   └── src/
│       ├── lib/                    # API client, formatting, bookability rules, .ics calendar export
│       ├── auth/                   # AuthContext (JWT session), route guards
│       ├── components/             # EventCard, BookingDialog, EventFilters, Modal, admin dialogs…
│       └── pages/                  # Login, Register, Events, EventDetails, MyBookings, Ticket, Admin
└── docs/                           # screenshots, test report
```

**Backend layers:**

```
HTTP route → Zod validation → Service (business rules) → Repository interface → Prisma (SQLite)
```

- **Single responsibility.** Routes handle only HTTP concerns. Services hold the business rules. Repositories handle persistence. Mappers turn database records into API output.
- **Dependency inversion.** Services depend on interfaces (`EventRepository`, `BookingRepository`, `UserRepository`, `PasswordHasher`, `TokenService`, `Clock`), not on Prisma or `Date.now()`. `container.ts` wires up the real implementations, while unit tests swap in in-memory fakes and a fixed clock.
- **Open/closed.** A new storage backend or token strategy is a new implementation of an interface; the services don't change.
- **Errors.** Services throw typed `AppError` subclasses, and a single middleware turns them into the standard error shape. Unexpected errors become a generic 500 and are never leaked to clients.

## How the business rules are enforced

| Rule | Implementation |
|---|---|
| Unique event code | Codes are normalised to upper case and checked before saving. The database unique constraint is also caught, so two simultaneous requests can't both succeed (409 `DUPLICATE_EVENT_CODE`). |
| Ticket count | Zod requires an **integer ≥ 1**. The service rejects counts above `seatsAvailable` (422). An invalid request writes nothing. |
| No overselling under concurrency | Seats are reserved with a **conditional decrement** (`UPDATE … WHERE seatsAvailable >= tickets`) inside a transaction, together with creating the booking. A test fires six concurrent requests for 3 tickets each at an event with 10 seats: exactly 3 succeed and 1 seat is left. |
| No past events | The service compares `startsAt` with an injected `Clock`. An event at or after its start time can't be booked (422 `EVENT_STARTED`). |
| Booking record | Each booking stores the user, the event, the ticket count, `totalCents` (price **at booking time** × tickets), `bookedAt`, the status and `cancelledAt`. Changing the price later doesn't affect existing bookings. |
| Cancellation | Only the owner can cancel (403 for anyone else, admins included), and only before the event starts. The status flips `CONFIRMED → CANCELLED` with a **conditional update**, and the seats are returned in the same transaction, so a double cancel (even a simultaneous one) can't return seats twice (409 `ALREADY_CANCELLED`). |
| Money | Prices are stored as integer **cents**, so there is no floating-point drift. The API accepts and returns currency units with at most 2 decimals. |

## TDD workflow

The git history follows Red → Green → Refactor for every feature:

```
test(auth): add failing specs for register, login and token auth          ← RED
feat(auth): implement JWT registration, login and authenticate middleware ← GREEN
test(events): add failing specs for event CRUD, search and add-seats      ← RED
feat(events): implement event catalogue, search and admin management      ← GREEN
test(bookings): add failing specs for booking and cancellation rules      ← RED
feat(bookings): implement booking, my-bookings and cancellation           ← GREEN
refactor(auth): resolve /me from req.user; add service unit tests         ← REFACTOR
test(frontend): scaffold React + Tailwind app and add failing UI specs    ← RED
feat(frontend): implement events dashboard, booking flow, ...             ← GREEN
test: add failing specs for admin stats, event sorting and booking detail ← RED
feat: add admin sales stats, event sorting and booking detail endpoint    ← GREEN
test(frontend): add failing specs for theme, e-tickets, event page, ...   ← RED
feat(frontend): cream & ink redesign with dark mode, e-tickets, ...       ← GREEN
style(frontend): box office noir theme with printed-ticket UI           ← restyle
```

Run `git log --reverse --oneline` to see the full story.

## Design decisions & trade-offs

- **SQLite + Prisma.** Reviewers can run the app with zero setup, and it is still a real, file-backed database. Moving to PostgreSQL only means changing `provider` and `DATABASE_URL`.
- **All event endpoints require login**, as the brief says. Unknown routes return JSON 404s.
- **Admins are seeded, not self-registered.** This prevents anyone from making themselves an admin; a test checks that `role: "ADMIN"` in a registration request is ignored.
- **Event dates must be in the future** when an event is created or rescheduled.
- **Deleting an event** also deletes its bookings (cascade). A production system would probably archive the event instead; this is noted as a future improvement.
- **The JWT is stored in `localStorage`** to keep the SPA simple. An httpOnly cookie with CSRF protection would be the next step for hardening.
- **The QR payload is not signed.** A real gate scanner would look the booking up through the API. Signing it (an HMAC or a JWT) would allow offline verification.
- **Possible next steps:** a gate-scanner mode for staff, pagination, refresh tokens, rate limiting, payment integration, email confirmations, event images, waitlists for sold-out events.

## My AI Usage

> ✍️ *Review this section and rewrite it in your own words before submitting. It must match how you actually worked. The interviewers will ask you about it.*

### Tools used
- **Claude Code** (Anthropic's agentic coding assistant, running Claude Opus 5.5 in the Claude desktop app).

### How I used it
- **Planning:** I gave Claude the assessment PDF and asked it to propose a stack and architecture. We chose TypeScript/Express/Prisma/SQLite for zero-config setup and React/Tailwind for the frontend.
- **Test-first development:** For each feature, Claude wrote the failing specs first (auth, events, bookings, then the UI), committed them as RED, implemented the code until they passed (GREEN), and then refactored. I reviewed the test cases to make sure they captured the business rules in the brief.
- **Boilerplate and implementation:** project scaffolding, Prisma schema, Zod schemas, repositories and services, React components and Tailwind styling.
- **Debugging:** Claude diagnosed issues such as Tailwind v4 rejecting `@apply` on custom classes (fixed by switching to `@utility`) and a test that compared two different timestamps. It also found a Vitest quirk with rejected mocks inside TanStack Query mutations and worked around it.
- **Verification:** Claude ran the app in a browser, walked through the booking, cancellation and admin flows, and captured the screenshots in `docs/screenshots` with a headless browser.
- **Redesigns and extra features:** after the first version, I asked Claude to replace the gradient UI with a calmer design and to add standout features. It built them test-first: admin sales stats, sorting, a booking-detail endpoint, QR e-tickets, an event details page and calendar export. I then gave it two printed-ticket samples as references and asked for a dark, Netflix-style theme with red accents. It turned them into the current "box office noir" design, with ticket-shaped cards, barcode stubs and outlined poster type.
- **Documentation:** a first draft of this README and the generated test report.

Every commit made with AI help has a `Co-authored-by` trailer, and the full chat history is in [`prompts/`](prompts/).

### Reflection
*(Replace with your own reflection.)* Using an AI agent made the TDD loop much faster. Writing exhaustive edge-case tests (concurrency, double cancellation, price snapshots) cost far less, so I wrote more of them than I would have by hand. The most valuable part of my role was reviewing: checking that the tests matched the brief, questioning design choices (for example, cents instead of floats, or atomic conditional updates), and checking the behaviour in the running app instead of trusting the output blindly.
