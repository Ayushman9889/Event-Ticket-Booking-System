# Demo video: narration

The voice-over for [`tickethub-demo.mp4`](tickethub-demo.mp4), scene by scene. The video was recorded by a scripted headless-browser walkthrough of the running app (against a separate, freshly seeded demo database). The narration is synthetic speech generated offline with the Piper text-to-speech engine.

**Intro.** Hi, and welcome to TicketHub, a full stack event ticket booking system, built test first for the Incubyte TDD kata. In the next few minutes, I'll walk through the app as a user and as an admin, and then explain how the frontend and the backend are built.

**Sign in.** We start on the sign in page. The design is deliberately calm. Cream paper, espresso ink, serif headings, and tickets that actually look like tickets. Let's sign in as a regular user.

**Dashboard.** This is the dashboard of upcoming events, soonest first. Each card shows the date, the venue, the price, and the seats that are left. Sold out events have their book button disabled, and events that are almost full get a warning.

**Search, filters & sorting.** Search is debounced, and it matches event names, venues and codes. I can also filter by category, by date range and by price range, and sort by date, price or name. All of this runs on the server, through the search endpoint.

**Event details.** Clicking an event opens its details page, with a countdown, a calendar export, and a link to share it.

**Booking.** Booking opens a dialog, where I choose how many tickets I want, and the total updates as I go. When I confirm, the API checks the business rules and reserves the seats in one atomic step.

**My bookings & e-ticket.** My bookings shows my stats, my upcoming bookings, and my history. Every confirmed booking comes with a printable e-ticket, with a QR code for the entrance.

**Cancellation.** I can cancel a booking any time before the event starts, and the tickets go straight back into the pool. Cancelling twice, or cancelling someone else's booking, is rejected by the API.

**Dark mode.** And of course, there's a dark mode. It follows the system setting by default, and it remembers my choice.

**Admin box office.** Now let's sign in as an admin. The box office shows revenue, tickets sold, bookings, and the best selling events with their occupancy, all from a dedicated stats endpoint. From here, admins can create, edit and delete events, and add seats.

**Server-side business rules.** Business rules are enforced on the server. Here, I try to create an event with a code that already exists, and the API rejects it with a clear error. Adding seats, on the other hand, works instantly.

**Frontend architecture.** On the frontend, it's React nineteen with TypeScript and Vite. Styling is Tailwind version four, with the design tokens defined as CSS variables, which is what turns dark mode into a single class switch. TanStack Query handles fetching, caching and invalidation, so seat counts refresh right after a booking. And an auth context stores the JWT, and signs the user out when it expires.

**Backend architecture.** The backend is Node and Express five, in TypeScript, with Prisma on SQLite. Every request goes through Zod validation, then a service that owns the business rules, then a repository. Services depend on interfaces, not on Prisma, so they can be unit tested with in-memory fakes and a controllable clock.

**Concurrency: never oversell.** The most important rule is: never oversell. Seats are reserved with a conditional update inside a transaction, which only decrements when enough seats remain. A test fires six bookings at the same moment, at an event with ten seats, and exactly three succeed. Cancelling uses the same trick, so seats can never be refunded twice.

**TDD & tests.** Everything was built test first. The git history shows red, green and refactor for each feature, with AI co-authorship on every commit. There are one hundred and ninety six automated tests. Integration tests against the real API, service unit tests, and React Testing Library tests, with about ninety nine percent line coverage on the backend.

**Outro.** To run it yourself, it's just npm run setup, and then npm run dev. Thanks for watching!
