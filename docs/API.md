# TEKZO API (v1)

Base URL (dev): `http://localhost:5000/api/v1` (the web app calls `/api/v1` through the Vite proxy).

## Conventions

- **Auth:** `Authorization: Bearer <Firebase ID token>` on every endpoint except `/health`.
- **Timestamps:** ISO-8601 UTC strings. The UI formats them in IST (`Asia/Kolkata`).
- **Success:** `{ "success": true, "data": <payload>, "meta"?: { page, pageSize, total, totalPages } }`
- **Error:** `{ "success": false, "error": { "code": string, "message": string, "details"?: unknown } }`

| Status | `error.code` | When |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` / `BAD_REQUEST` | invalid body/params/query, malformed JSON. `details` = `[{ path, message }]` |
| 401 | `UNAUTHENTICATED` | missing, malformed, invalid or expired token |
| 403 | `FORBIDDEN` | no profile yet, wrong role, or unverified email (when enforced) |
| 404 | `NOT_FOUND` | record missing **or belonging to another business** |
| 409 | `CONFLICT` | duplicate email, onboarding already done |
| 429 | `RATE_LIMITED` | too many requests |
| 501 | `NOT_IMPLEMENTED` | placeholder module |
| 500 | `INTERNAL_ERROR` | unexpected error (details are logged, not returned) |

## Health

`GET /health` → `200 { success: true, data: { status: "ok", service: "tekzo-api" } }`

## Auth

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/auth/me` | token | Current profile. `404` until onboarding is complete. |
| POST | `/auth/bootstrap` | token | First-login onboarding. Creates `users/{uid}` + a business; caller becomes `admin`. `409` if already done. |

`POST /auth/bootstrap` body: `{ displayName, businessName, city?="Hyderabad", state?="Telangana" }`. There is **no** role field by design.

## Customers (implemented, `admin` only, scoped to the caller's business)

| Method | Path | Description |
| --- | --- | --- |
| GET | `/customers` | List with search, filter, sort, pagination |
| GET | `/customers/:id` | One customer (`404` if missing / other tenant) |
| POST | `/customers` | Create (`201`) |
| PUT | `/customers/:id` | Update (full replacement of editable fields) |
| DELETE | `/customers/:id` | Delete → `{ data: { id } }` |

**List query:** `page` (default 1), `pageSize` (1–100, default 10), `search` (name, email, phones, code, PIN), `status` (`active|inactive|blocked`), `city` (exact, case-insensitive), `sortBy` (`fullName|createdAt|city|status`, default `createdAt`), `sortOrder` (`asc|desc`, default `desc`).

**Body (POST / PUT):**

```json
{
  "fullName": "Ravi Kumar",
  "email": "ravi@example.com",
  "phone": "9876543210",
  "alternatePhone": "",
  "address": "12-3-45 Banjara Hills",
  "city": "Hyderabad",
  "state": "Telangana",
  "pinCode": "500034",
  "status": "active"
}
```

Rules: phone = Indian mobile (`+91`/`0` prefix accepted, normalised to 10 digits); PIN = 6 digits not starting with 0; email lower-cased and unique per business; `alternatePhone` optional (`""` → `null`).

**Customer object:** the body fields plus `id`, `customerCode` (e.g. `CUS-K7M2QX`), `businessId`, `createdAt`, `updatedAt`. `id`, `customerCode`, `businessId`, `createdAt` are immutable.

## Placeholders (`501 NOT_IMPLEMENTED`)

`/bookings`, `/service-requests`, `/job-cards`, `/tech-partners`, `/payments`, `/reviews`. Planned scope is in `client/src/routes/modules.ts` and DATABASE.md. Replace the placeholder in `server/src/routes/index.ts` when implementing.

### Planned additions (not implemented)

Payments: backend-verified Razorpay orders/webhooks (never store raw card data). Location tracking and chat: prefer realtime providers (Firestore listeners with strict rules, or a managed audio/video service) rather than a custom calling stack. Maps: provider behind a configurable server-side adapter so API keys never reach the browser.
