# Development guide

## Day-one commands

```bash
npm install
npm run dev
```

## Rules of the road

1. TypeScript strict. No `any` (ESLint errors on it); if unavoidable, document with a comment.
2. No hardcoded colours: use token utilities (`bg-primary`, `text-muted`, ...) or edit `client/src/styles/tokens.css`.
3. Client never imports Firestore; call the API through a feature `services/` file.
4. New backend routes always use `validate(...)` and the auth middleware; roles come from the DB.
5. Scope every query by `businessId`.
6. Don't claim a feature works until it is implemented *and* tested. Mark unbuilt things as placeholders.
7. Use the Motion presets in `client/src/lib/motion.ts`; keep animations subtle.

## Adding a new module

Example: **bookings**. Copy the Customers structure.

**Server**
1. `server/src/modules/bookings/` → add `booking.types.ts`, `booking.schema.ts` (Zod), `booking.repository.ts` (interface + Firestore implementation), `booking.service.ts`, `booking.controller.ts`, `booking.routes.ts` (copy `customers/*`).
2. In `server/src/routes/index.ts` remove `'bookings'` from the placeholder list and mount `createBookingRoutes(...)`. Wire the service in `app.ts` (add an injectable repository to `AppDependencies`).
3. Add rules (if the client ever needs direct access) and indexes in `firebase/`.
4. Tests: add `server/tests/bookings.test.ts` with an in-memory repository in `tests/utils`.

**Client**
1. `client/src/features/bookings/{components,hooks,services,schemas,types,utils}` (copy `features/customers`).
2. Replace `pages/bookings/BookingsPage.tsx` with the real pages and update `routes/index.tsx` (keep `ProtectedRoute allowedRoles`).
3. In `routes/modules.ts` set `placeholder: false`.

**Docs**: update `docs/API.md` and `docs/DATABASE.md`.

## Suggested build order

1. TECH PARTNER registration + verification workflow (critical: protects trust)
2. Service catalogue + Service Requests + Smart Repair Cost Estimator
3. Bookings with status timeline + time-duration tracking
4. Job Cards + Digital Service History + warranty
5. Payments (Razorpay: create order on server, verify signature on server, never store card data)
6. TECH FINDER (map provider behind a server-side adapter; keys never in the browser)
7. Reviews + TECH PARTNER Trust Score, then chat/calls (managed real-time provider), tracking with explicit consent

## Troubleshooting

- *"Firebase is not configured"* banner → fill `client/.env`, restart `npm run dev`.
- *API 500 about credentials* → fill `server/.env` (`FIREBASE_PRIVATE_KEY` must keep quotes and `\n`).
- *403 "Account setup is incomplete"* → finish onboarding (`/onboarding`).
- *CORS error* → add your web origin to `CORS_ORIGINS` in `server/.env`.
