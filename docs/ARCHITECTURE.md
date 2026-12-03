# TEKZO Architecture

## Principles

1. **Modular**: every business capability is a vertical slice on both sides (client feature + server module).
2. **Backend is the authority**: roles, tenancy and validation are enforced by the API. The client only improves UX.
3. **Frontend never touches Firestore** for business data. The client uses Firebase only for Authentication.
4. **Design tokens, not hex codes**: colours/radius/shadows live in `client/src/styles/tokens.css`.
5. **Honest placeholders**: unbuilt modules show a "Coming soon" page and return `501` from the API. No fake data.

## Request lifecycle

```
Axios interceptor adds   Authorization: Bearer <Firebase ID token>
→ helmet / cors / rate-limit / pino-http / json parser
→ route
→ auth.requireProfile      verify ID token (Admin SDK), load users/{uid} → req.user {role, businessId}
→ auth.requireRole(...)    role check (role comes from Firestore, never from the request)
→ validate({body,params,query})   Zod, parsed values go to res.locals.validated
→ controller               thin: reads validated input, calls service, shapes the response
→ service                  business rules (uniqueness, immutable fields, 404s)
→ repository               the only layer that knows about Firestore
→ errorHandler             ApiError / ZodError → consistent JSON error
```

## Roles & the three experiences

Roles: `admin` (business owner/admin of a tenant), `tech_partner`, `customer`. Today self-registration creates an `admin` with a new business; the Customers API is `admin`-only.

Keep three separate UIs on one backend as the product grows: **TEKZO Customer** (appliance owners), **TEKZO TECH PARTNER** (technicians / shop owners), **TEKZO Admin**. In the client, add a route group per role in `routes/index.tsx` with its own layout. Granting `tech_partner`/`customer` roles must be a backend flow (invite, verification approval); there is intentionally no role field in any public endpoint.

## Multi-tenancy

Every business document carries `businessId`. Repositories take `businessId` as the first argument and `findById` returns `null` for another tenant's record (reported as 404, so existence never leaks). Always follow this pattern in new modules.

## Server layout

| Folder | Responsibility |
| --- | --- |
| `config/` | env validation (Zod), Pino logger, Firebase Admin init (lazy; refuses real Firebase in tests) |
| `middleware/` | auth (token + role), validate, error handler |
| `modules/<name>/` | `routes → controller → service → repository`, plus `schema` (Zod) and `types` |
| `routes/` | versioned router (`/api/v1`) mounting modules and placeholders |
| `utils/` | `ApiError`, response helper, placeholder router, id helpers |
| `app.ts` | builds the Express app with **injectable** dependencies (used by tests) |

## Client layout

| Folder | Responsibility |
| --- | --- |
| `components/ui` | design-system primitives: Button, Input, Select, Modal, Dropdown, Card, Badge, Table, Pagination, Skeleton, EmptyState, Breadcrumb (Toast lives in `contexts/ToastContext`) |
| `components/layout` | `AppLayout`, collapsible `Sidebar`, `Navbar` |
| `components/common` | PageHeader, PlaceholderPage, ConfirmDialog, Logo, loaders |
| `features/<name>` | components, hooks, services (API calls), schemas (Zod), types, utils for one domain |
| `pages/<name>` | route-level screens, thin: compose feature pieces |
| `contexts/` | Auth, Toast |
| `lib/` | firebase init, Axios client (token interceptor + error normalisation), Motion presets |
| `routes/` | route table, guards, `modules.ts` (navigation + placeholder metadata) |

## Motion

`motion` package, imported from `motion/react`. Reusable presets live in `lib/motion.ts` (page, card stagger, modal, dropdown, toast). `<MotionConfig reducedMotion="user">` in `App.tsx` honours the OS reduced-motion setting. Used for page transitions, sidebar, modals, dropdowns, cards, buttons and toasts. Booking-status transitions will reuse the same presets when bookings are built.

## Security checklist (implemented)

- Firebase ID-token verification on the server; role/tenant from Firestore
- Helmet, strict CORS allow-list, rate limiting on `/api`, 1 MB JSON body limit
- Zod validation for body, params and query; stripped unknown fields (cannot set `businessId`, `id`, role)
- Firestore rules: deny all client access except reading your own `users/{uid}`
- Secrets only in `server/.env` (git-ignored); client env contains public web config only
- Pino with `Authorization`/`cookie` header redaction

## Known limitations / next steps

- **Customer list scans a tenant's customers** (cap 2000) and filters/sorts/paginates in memory, because Firestore has no substring search. Fine for small/medium businesses; move to cursor pagination + a search service when needed (only `customer.repository.ts` changes).
- **Rate limiter is in-memory** (per instance). Use a shared store (e.g. Redis) when running multiple instances.
- **No phone OTP yet.** `authService` is the single place to extend; Firebase supports phone auth.
- **Email verification** is sent and shown as a banner; enforcement is opt-in via `REQUIRE_VERIFIED_EMAIL`.
- **No audit log yet** (`auditLogs` collection is documented in DATABASE.md).
- Future modules need their own Firestore rules/indexes entries; see DATABASE.md.
