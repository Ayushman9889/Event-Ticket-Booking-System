# Test Report

Generated on 2026-12-12 17:37 UTC by running `npm run test:coverage` in `backend/` and `frontend/` (Vitest 5, Node v26.14.0).

| Suite | Test files | Tests | Statements | Branches | Functions | Lines |
|---|---|---|---|---|---|---|
| Backend (API) | 12 passed (12) | 140 passed (140) | 98.61% | 92.52% | 99.17% | 99.68% |
| Frontend (SPA) | 14 passed (14) | 55 passed (55) | 83.59% | 82.32% | 77.52% | 84.47% |

## Backend

Integration tests run the real Express app (via Supertest) against a SQLite test database; unit tests exercise the services with in-memory repository fakes and a fixed clock.

```text
 ✓ tests/integration/auth.test.ts > POST /api/auth/register > creates a user and returns a token with the public profile
 ✓ tests/integration/auth.test.ts > POST /api/auth/register > never exposes the password hash
 ✓ tests/integration/auth.test.ts > POST /api/auth/register > normalises the email to lower case
 ✓ tests/integration/auth.test.ts > POST /api/auth/register > always registers regular users, even if a role is supplied
 ✓ tests/integration/auth.test.ts > POST /api/auth/register > rejects a duplicate email with 409
 ✓ tests/integration/auth.test.ts > POST /api/auth/register > rejects missing name with a validation error
 ✓ tests/integration/auth.test.ts > POST /api/auth/register > rejects invalid email with a validation error
 ✓ tests/integration/auth.test.ts > POST /api/auth/register > rejects short password with a validation error
 ✓ tests/integration/auth.test.ts > POST /api/auth/login > returns a token for valid credentials
 ✓ tests/integration/auth.test.ts > POST /api/auth/login > accepts the email in any case
 ✓ tests/integration/auth.test.ts > POST /api/auth/login > rejects a wrong password with 401
 ✓ tests/integration/auth.test.ts > POST /api/auth/login > rejects an unknown email with the same 401 (no user enumeration)
 ✓ tests/integration/auth.test.ts > GET /api/auth/me (token authentication) > returns the current user for a valid bearer token
 ✓ tests/integration/auth.test.ts > GET /api/auth/me (token authentication) > rejects requests without a token
 ✓ tests/integration/auth.test.ts > GET /api/auth/me (token authentication) > rejects a malformed or tampered token
 ✓ tests/integration/auth.test.ts > GET /api/auth/me (token authentication) > rejects a token for a user that no longer exists
 ✓ tests/integration/events.test.ts > authorization on /api/events > requires authentication to list events
 ✓ tests/integration/events.test.ts > authorization on /api/events > forbids regular users from POST /api/events
 ✓ tests/integration/events.test.ts > authorization on /api/events > forbids regular users from PUT /api/events/some-id
 ✓ tests/integration/events.test.ts > authorization on /api/events > forbids regular users from DELETE /api/events/some-id
 ✓ tests/integration/events.test.ts > authorization on /api/events > forbids regular users from POST /api/events/some-id/add-seats
 ✓ tests/integration/events.test.ts > POST /api/events > lets an admin create an event
 ✓ tests/integration/events.test.ts > POST /api/events > stores the price exactly (in cents) without floating point drift
 ✓ tests/integration/events.test.ts > POST /api/events > normalises the event code to upper case
 ✓ tests/integration/events.test.ts > POST /api/events > rejects a duplicate event code with a clear 409 error
 ✓ tests/integration/events.test.ts > POST /api/events > rejects missing name
 ✓ tests/integration/events.test.ts > POST /api/events > rejects missing code
 ✓ tests/integration/events.test.ts > POST /api/events > rejects unknown category
 ✓ tests/integration/events.test.ts > POST /api/events > rejects negative price
 ✓ tests/integration/events.test.ts > POST /api/events > rejects price with more than 2 decimals
 ✓ tests/integration/events.test.ts > POST /api/events > rejects fractional seats
 ✓ tests/integration/events.test.ts > POST /api/events > rejects negative seats
 ✓ tests/integration/events.test.ts > POST /api/events > rejects invalid date
 ✓ tests/integration/events.test.ts > POST /api/events > rejects a date in the past
 ✓ tests/integration/events.test.ts > GET /api/events > lists only upcoming events, soonest first
 ✓ tests/integration/events.test.ts > GET /api/events > includes past events when includePast=true (for admin management)
 ✓ tests/integration/events.test.ts > GET /api/events > exposes price in currency units
 ✓ tests/integration/events.test.ts > GET /api/events/search > searches by partial, case-insensitive name
 ✓ tests/integration/events.test.ts > GET /api/events/search > searches by venue
 ✓ tests/integration/events.test.ts > GET /api/events/search > filters by category
 ✓ tests/integration/events.test.ts > GET /api/events/search > filters by date range (inclusive)
 ✓ tests/integration/events.test.ts > GET /api/events/search > treats a date-only "to" as the end of that day
 ✓ tests/integration/events.test.ts > GET /api/events/search > filters by price range in currency units
 ✓ tests/integration/events.test.ts > GET /api/events/search > supports a free-text q across name, venue and code
 ✓ tests/integration/events.test.ts > GET /api/events/search > combines filters
 ✓ tests/integration/events.test.ts > GET /api/events/search > can include past events
 ✓ tests/integration/events.test.ts > GET /api/events/search > rejects an inverted price range
 ✓ tests/integration/events.test.ts > GET /api/events/search > rejects an invalid date
 ✓ tests/integration/events.test.ts > GET /api/events/:id > returns a single event
 ✓ tests/integration/events.test.ts > GET /api/events/:id > returns 404 for an unknown event
 ✓ tests/integration/events.test.ts > PUT /api/events/:id > updates the given fields only
 ✓ tests/integration/events.test.ts > PUT /api/events/:id > rejects changing the code to one used by another event
 ✓ tests/integration/events.test.ts > PUT /api/events/:id > allows keeping the same code
 ✓ tests/integration/events.test.ts > PUT /api/events/:id > validates fields
 ✓ tests/integration/events.test.ts > PUT /api/events/:id > returns 404 for an unknown event
 ✓ tests/integration/events.test.ts > DELETE /api/events/:id > deletes the event
 ✓ tests/integration/events.test.ts > DELETE /api/events/:id > returns 404 for an unknown event
 ✓ tests/integration/events.test.ts > POST /api/events/:id/add-seats > adds seats to the event
 ✓ tests/integration/events.test.ts > POST /api/events/:id/add-seats > rejects an invalid seat count (0)
 ✓ tests/integration/events.test.ts > POST /api/events/:id/add-seats > rejects an invalid seat count (-5)
 ✓ tests/integration/events.test.ts > POST /api/events/:id/add-seats > rejects an invalid seat count (2.5)
 ✓ tests/integration/events.test.ts > POST /api/events/:id/add-seats > rejects an invalid seat count (ten)
 ✓ tests/integration/events.test.ts > POST /api/events/:id/add-seats > returns 404 for an unknown event
 ✓ tests/integration/bookings.test.ts > POST /api/events/:id/book > books tickets, records the booking and decreases seats
 ✓ tests/integration/bookings.test.ts > POST /api/events/:id/book > locks in the ticket price at the time of booking
 ✓ tests/integration/bookings.test.ts > POST /api/events/:id/book > allows booking every remaining seat
 ✓ tests/integration/bookings.test.ts > POST /api/events/:id/book > rejects zero tickets and leaves seats unchanged
 ✓ tests/integration/bookings.test.ts > POST /api/events/:id/book > rejects negative tickets and leaves seats unchanged
 ✓ tests/integration/bookings.test.ts > POST /api/events/:id/book > rejects fractional tickets and leaves seats unchanged
 ✓ tests/integration/bookings.test.ts > POST /api/events/:id/book > rejects a string and leaves seats unchanged
 ✓ tests/integration/bookings.test.ts > POST /api/events/:id/book > rejects a missing ticket count and leaves seats unchanged
 ✓ tests/integration/bookings.test.ts > POST /api/events/:id/book > rejects more tickets than seats available
 ✓ tests/integration/bookings.test.ts > POST /api/events/:id/book > rejects booking a sold-out event
 ✓ tests/integration/bookings.test.ts > POST /api/events/:id/book > rejects booking an event that has already started
 ✓ tests/integration/bookings.test.ts > POST /api/events/:id/book > rejects booking at the exact start time
 ✓ tests/integration/bookings.test.ts > POST /api/events/:id/book > returns 404 for an unknown event
 ✓ tests/integration/bookings.test.ts > POST /api/events/:id/book > requires authentication
 ✓ tests/integration/bookings.test.ts > POST /api/events/:id/book > never oversells under concurrent requests
 ✓ tests/integration/bookings.test.ts > GET /api/bookings/me > lists only the current user's bookings, newest first, with event details
 ✓ tests/integration/bookings.test.ts > GET /api/bookings/me > returns an empty list when the user has no bookings
 ✓ tests/integration/bookings.test.ts > GET /api/bookings/me > requires authentication
 ✓ tests/integration/bookings.test.ts > POST /api/bookings/:id/cancel > cancels the booking and returns its tickets to the event
 ✓ tests/integration/bookings.test.ts > POST /api/bookings/:id/cancel > keeps the cancelled booking in the user history
 ✓ tests/integration/bookings.test.ts > POST /api/bookings/:id/cancel > forbids cancelling someone else’s booking
 ✓ tests/integration/bookings.test.ts > POST /api/bookings/:id/cancel > does not let admins cancel other users’ bookings either
 ✓ tests/integration/bookings.test.ts > POST /api/bookings/:id/cancel > rejects cancelling the same booking twice without double-returning seats
 ✓ tests/integration/bookings.test.ts > POST /api/bookings/:id/cancel > handles concurrent double-cancel safely
 ✓ tests/integration/bookings.test.ts > POST /api/bookings/:id/cancel > rejects cancelling once the event has started
 ✓ tests/integration/bookings.test.ts > POST /api/bookings/:id/cancel > returns 404 for an unknown booking
 ✓ tests/integration/sorting-and-booking-detail.test.ts > GET /api/events/search?sort= > defaults to soonest first
 ✓ tests/integration/sorting-and-booking-detail.test.ts > GET /api/events/search?sort= > sorts by price ascending and descending
 ✓ tests/integration/sorting-and-booking-detail.test.ts > GET /api/events/search?sort= > sorts by name
 ✓ tests/integration/sorting-and-booking-detail.test.ts > GET /api/events/search?sort= > rejects an unknown sort
 ✓ tests/integration/sorting-and-booking-detail.test.ts > GET /api/bookings/:id > returns the booking to its owner
 ✓ tests/integration/sorting-and-booking-detail.test.ts > GET /api/bookings/:id > hides other users' bookings
 ✓ tests/integration/sorting-and-booking-detail.test.ts > GET /api/bookings/:id > returns 404 for an unknown booking
 ✓ tests/integration/admin-stats.test.ts > GET /api/admin/stats > is admin only
 ✓ tests/integration/admin-stats.test.ts > GET /api/admin/stats > returns zeroed stats for an empty catalogue
 ✓ tests/integration/admin-stats.test.ts > GET /api/admin/stats > aggregates revenue and tickets from confirmed bookings only
 ✓ tests/integration/admin-stats.test.ts > GET /api/admin/stats > ranks top events by revenue with occupancy
 ✓ tests/integration/error-handling.test.ts > error handling > returns 400 INVALID_JSON for a malformed body
 ✓ tests/integration/error-handling.test.ts > error handling > hides unexpected errors behind a generic 500
 ✓ tests/integration/health.test.ts > GET /api/health > reports the API is up
 ✓ tests/integration/health.test.ts > GET /api/health > returns a JSON 404 for unknown routes
 ✓ tests/unit/booking.service.test.ts > BookingService > book > computes the total from the current ticket price
 ✓ tests/unit/booking.service.test.ts > BookingService > book > reports a sold-out event clearly
 ✓ tests/unit/booking.service.test.ts > BookingService > book > tells the user how many seats are left
 ✓ tests/unit/booking.service.test.ts > BookingService > book > rejects an event starting exactly now
 ✓ tests/unit/booking.service.test.ts > BookingService > book > surfaces a lost race on the atomic reservation as NOT_ENOUGH_SEATS
 ✓ tests/unit/booking.service.test.ts > BookingService > book > throws NotFound for an unknown event
 ✓ tests/unit/booking.service.test.ts > BookingService > cancel > returns seats and stamps the cancellation time
 ✓ tests/unit/booking.service.test.ts > BookingService > cancel > only allows the owner to cancel
 ✓ tests/unit/booking.service.test.ts > BookingService > cancel > rejects a second cancellation
 ✓ tests/unit/booking.service.test.ts > BookingService > cancel > treats a lost race on the atomic cancel as already cancelled
 ✓ tests/unit/booking.service.test.ts > BookingService > cancel > rejects cancelling once the event has started
 ✓ tests/unit/booking.service.test.ts > BookingService > cancel > throws NotFound for an unknown booking
 ✓ tests/unit/auth.service.test.ts > AuthService > stores only the hashed password
 ✓ tests/unit/auth.service.test.ts > AuthService > issues a token that resolves back to the same user
 ✓ tests/unit/auth.service.test.ts > AuthService > rejects a token signed with another secret
 ✓ tests/unit/auth.service.test.ts > JwtTokenService > returns null for garbage and expired tokens
 ✓ tests/unit/auth.service.test.ts > JwtTokenService > round-trips the user id and role
 ✓ tests/unit/event.service.test.ts > EventService > converts the price to cents on create
 ✓ tests/unit/event.service.test.ts > EventService > rejects a duplicate code on create
 ✓ tests/unit/event.service.test.ts > EventService > maps a database unique-constraint race to DUPLICATE_EVENT_CODE
 ✓ tests/unit/event.service.test.ts > EventService > rethrows unexpected repository errors
 ✓ tests/unit/event.service.test.ts > EventService > rejects moving an event into the past
 ✓ tests/unit/event.service.test.ts > EventService > lists only events after "now" by default
 ✓ tests/unit/event.service.test.ts > EventService > adds seats to an existing event only
 ✓ tests/unit/money.test.ts > money helpers > toCents(19.99) = 1999
 ✓ tests/unit/money.test.ts > money helpers > toCents(0.30000000000000004) = 30
 ✓ tests/unit/money.test.ts > money helpers > toCents(100) = 10000
 ✓ tests/unit/money.test.ts > money helpers > toCents(0) = 0
 ✓ tests/unit/money.test.ts > money helpers > converts cents back to currency units
 ✓ tests/unit/money.test.ts > money helpers > hasAtMostTwoDecimals(10) = true
 ✓ tests/unit/money.test.ts > money helpers > hasAtMostTwoDecimals(10.5) = true
 ✓ tests/unit/money.test.ts > money helpers > hasAtMostTwoDecimals(10.55) = true
 ✓ tests/unit/money.test.ts > money helpers > hasAtMostTwoDecimals(19.99) = true
 ✓ tests/unit/money.test.ts > money helpers > hasAtMostTwoDecimals(10.555) = false
 ✓ tests/unit/stats.service.test.ts > StatsService > keeps only the top 5 events by revenue
 ✓ tests/unit/stats.service.test.ts > StatsService > reports zero occupancy when an event has no capacity

 Test Files  12 passed (12)
      Tests  140 passed (140)
```

### Coverage

```text
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   98.61 |    92.52 |   99.17 |   99.68 |                   
 src               |   95.65 |     87.5 |     100 |     100 |                   
  app.ts           |   93.33 |    66.66 |     100 |     100 | 23                
 src/admin         |   96.66 |    81.25 |     100 |     100 |                   
  ...repository.ts |   93.33 |    78.57 |     100 |     100 | 40-47             
 src/auth          |   98.11 |    94.73 |     100 |     100 |                   
  token-service.ts |   88.88 |       75 |     100 |     100 | 25                
 src/bookings      |     100 |    97.22 |     100 |     100 |                   
  ...ng.service.ts |     100 |    96.15 |     100 |     100 | 44                
 src/config        |      75 |     37.5 |      75 |   85.71 |                   
  env.ts           |      75 |     37.5 |      75 |   85.71 | 6                 
 src/shared        |     100 |    84.61 |     100 |     100 |                   
  validation.ts    |     100 |    66.66 |     100 |     100 | 12-15             
-------------------|---------|----------|---------|---------|-------------------

```

## Frontend

Component and page tests use React Testing Library + user-event in jsdom, with the API module mocked.

```text
 ✓ src/lib/api.test.ts > toQuery > skips empty values
 ✓ src/lib/api.test.ts > api client > sends the bearer token and JSON body
 ✓ src/lib/api.test.ts > api client > turns error envelopes into ApiError
 ✓ src/lib/api.test.ts > api client > returns undefined for 204 responses
 ✓ src/lib/api.test.ts > api client > announces an expired session on 401 when a token was sent
 ✓ src/lib/api.test.ts > api client > reports network failures clearly
 ✓ src/lib/calendar.test.ts > buildIcs > produces a valid VEVENT with UTC times
 ✓ src/lib/calendar.test.ts > buildIcs > escapes commas and semicolons in text fields
 ✓ src/lib/eventStatus.test.ts > getBookability > allows booking a future event with seats
 ✓ src/lib/eventStatus.test.ts > getBookability > blocks a sold-out event
 ✓ src/lib/eventStatus.test.ts > getBookability > blocks an event that has started (takes priority over sold out)
 ✓ src/lib/eventStatus.test.ts > getBookability > uses the provided "now"
 ✓ src/lib/eventStatus.test.ts > canCancel > allows cancelling a confirmed booking for a future event
 ✓ src/lib/eventStatus.test.ts > canCancel > does not allow cancelling a cancelled booking
 ✓ src/lib/eventStatus.test.ts > canCancel > does not allow cancelling once the event has started
 ✓ src/auth/RouteGuards.test.tsx > route guards > redirects anonymous visitors to the login page
 ✓ src/auth/RouteGuards.test.tsx > route guards > restores the session from a stored token
 ✓ src/auth/RouteGuards.test.tsx > route guards > keeps regular users out of the admin area
 ✓ src/auth/RouteGuards.test.tsx > route guards > lets admins into the admin area
 ✓ src/pages/MyBookingsPage.test.tsx > MyBookingsPage > lists the user bookings
 ✓ src/pages/AdminStats.test.tsx > AdminPage analytics > shows revenue, tickets sold and top events with occupancy
 ✓ src/pages/AdminPage.test.tsx > AdminPage > lists all events including past ones
 ✓ src/pages/TicketPage.test.tsx > TicketPage > shows a scannable e-ticket for a confirmed booking
 ✓ src/pages/TicketPage.test.tsx > TicketPage > marks a cancelled booking as void
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > starts at one ticket and shows the total
 ✓ src/components/EventCard.test.tsx > EventCard > shows the key event details
 ✓ src/components/EventCard.test.tsx > EventCard > calls onBook when the Book button is clicked
 ✓ src/components/EventCard.test.tsx > EventCard > disables the button when the event is sold out
 ✓ src/pages/MyBookingsPage.test.tsx > MyBookingsPage > shows a Cancel button only on bookings that can still be cancelled
 ✓ src/components/EventCard.test.tsx > EventCard > disables the button when the event has already started
 ✓ src/components/EventCard.test.tsx > EventCard > links the title to the event details page
 ✓ src/components/EventCard.test.tsx > EventCard > warns when only a few seats are left
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > updates the total as tickets change
 ✓ src/pages/MyBookingsPage.test.tsx > MyBookingsPage > cancels a booking after confirmation
 ✓ src/pages/MyBookingsPage.test.tsx > MyBookingsPage > shows an empty state when there are no bookings
 ✓ src/pages/EventDetailsPage.test.tsx > EventDetailsPage > shows the full event details and lets the user book
 ✓ src/pages/EventDetailsPage.test.tsx > EventDetailsPage > disables booking for a sold-out event
 ✓ src/pages/EventsPage.test.tsx > EventsPage > features the next bookable event on the billboard
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > cannot go below 1 or above the seats available
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > books the chosen number of tickets and closes
 ✓ src/components/BookingDialog.test.tsx > BookingDialog > shows the server error when booking fails
 ✓ src/pages/EventsPage.test.tsx > EventsPage > shows all upcoming events
 ✓ src/pages/LoginPage.test.tsx > LoginPage > logs in and stores the token
 ✓ src/pages/RegisterPage.test.tsx > RegisterPage > registers and starts a session
 ✓ src/pages/AdminPage.test.tsx > AdminPage > creates an event from the form
 ✓ src/pages/LoginPage.test.tsx > LoginPage > shows an error for invalid credentials
 ✓ src/pages/AdminPage.test.tsx > AdminPage > edits an existing event with prefilled values
 ✓ src/pages/AdminPage.test.tsx > AdminPage > adds seats
 ✓ src/pages/AdminPage.test.tsx > AdminPage > deletes an event after confirmation
 ✓ src/pages/EventsPage.test.tsx > EventsPage > searches with the typed text
 ✓ src/pages/EventsPage.test.tsx > EventsPage > filters by category chip
 ✓ src/pages/EventsPage.test.tsx > EventsPage > filters by price range from the filters panel
 ✓ src/pages/EventsPage.test.tsx > EventsPage > sorts events by price
 ✓ src/pages/EventsPage.test.tsx > EventsPage > opens the booking dialog from a card
 ✓ src/pages/EventsPage.test.tsx > EventsPage > shows an empty state when nothing matches

 Test Files  14 passed (14)
      Tests  55 passed (55)
```

### Coverage

```text
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   83.59 |    82.32 |   77.52 |   84.47 |                   
 src               |      50 |      100 |       0 |      50 |                   
  App.tsx          |       0 |      100 |       0 |       0 | 14                
 src/auth          |   76.92 |    66.66 |   81.25 |   79.54 |                   
  AuthContext.tsx  |   79.48 |       75 |   84.61 |   82.35 | 27-30,49-50       
  RouteGuards.tsx  |   69.23 |       60 |   66.66 |      70 | 22-24             
 src/components    |   79.16 |       80 |   73.41 |   79.86 |                   
  ...atsDialog.tsx |     100 |       50 |     100 |     100 | 41-49             
  ...ingDialog.tsx |   80.95 |    66.66 |   63.63 |   83.33 | 32,68-79          
  CategoryArt.tsx  |     100 |    92.85 |     100 |     100 | 15                
  ...irmDialog.tsx |     100 |    66.66 |     100 |     100 | 31                
  EventCard.tsx    |     100 |    97.05 |     100 |     100 | 22                
  EventFilters.tsx |   79.31 |    89.47 |   76.47 |   76.92 | 29-30,77,109-117  
  ...ormDialog.tsx |     100 |    88.57 |     100 |     100 | 58,70,96-105      
  Layout.tsx       |       0 |      100 |       0 |       0 | 5                 
  Modal.tsx        |     100 |    66.66 |     100 |     100 | 18                
  Navbar.tsx       |   13.63 |     5.55 |    9.09 |   16.66 | 7,24-89           
  ShareActions.tsx |   28.57 |      100 |   33.33 |   28.57 | 9-13,18           
 src/lib           |   81.18 |    82.14 |   68.18 |   81.92 |                   
  api.ts           |   77.08 |    88.23 |      50 |   77.27 | ...80,83,86,90,92 
  calendar.ts      |   66.66 |       50 |      75 |   63.63 | 37-43             
  errors.ts        |   57.14 |       50 |      50 |      75 | 10                
  format.ts        |   95.65 |       50 |     100 |     100 | 35                
 src/pages         |   90.42 |    86.53 |   86.48 |   91.07 |                   
  AdminPage.tsx    |   88.88 |    83.33 |      85 |   90.62 | 93,124,183        
  ...tailsPage.tsx |   84.61 |       76 |   83.33 |    90.9 | 36,117            
  EventsPage.tsx   |    91.3 |    91.89 |   83.33 |   90.47 | 141,153           
  ...kingsPage.tsx |   89.74 |    89.28 |   88.23 |    87.5 | 86-87,93,150      
  NotFoundPage.tsx |       0 |      100 |       0 |       0 | 6                 
  RegisterPage.tsx |   95.23 |    66.66 |     100 |      95 | 28                
  TicketPage.tsx   |   88.88 |    94.73 |      80 |    87.5 | 25,44             
-------------------|---------|----------|---------|---------|-------------------

```
