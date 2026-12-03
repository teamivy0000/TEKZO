# TEKZO Database (Cloud Firestore)

## Conventions

- **Collection names:** lowerCamelCase plural (`customers`, `techPartners`, `serviceRequests`).
- **Document IDs:** `users/{firebaseUid}`; everything else a random UUID (`crypto.randomUUID()`). Human-friendly codes (`CUS-K7M2QX`) are stored in a separate field.
- **Timestamps:** ISO-8601 UTC strings (`createdAt`, `updatedAt`). Display in IST on the client. (Switch to Firestore `Timestamp` if you need server-side time queries/TTL.)
- **Tenancy:** every business document has `businessId`. All repository queries filter by it.
- **Access:** all reads/writes go through the API (Admin SDK). `firestore.rules` denies client access except a user reading their own `users/{uid}`.
- **Validation:** Zod at the API boundary. Firestore holds already-validated data.
- **Pagination:** today in-memory over a tenant-scoped query (cap 2000). Planned: cursor pagination (`orderBy` + `startAfter`) and an external search index.

## Implemented collections

### `users/{uid}`
`uid, email, displayName, role ('admin'|'tech_partner'|'customer'), businessId | null, createdAt, updatedAt`

### `businesses/{businessId}`
`id, name, ownerUid, city, state, createdAt, updatedAt`

### `customers/{customerId}`
`id, customerCode, businessId, fullName, email (lower-case, unique per business), phone, alternatePhone | null, address, city, state, pinCode, status ('active'|'inactive'|'blocked'), createdAt, updatedAt`

Indexes (`firebase/firestore.indexes.json`): `businessId + createdAt desc`, `businessId + status + createdAt desc`. The current queries only use equality filters (auto-indexed); the composite indexes are ready for the cursor pagination upgrade. Deploy with `firebase deploy --only firestore:indexes`.

## Planned collections (documented only, not implemented)

| Collection | Purpose | Key fields / relations |
| --- | --- | --- |
| `techPartners` | TECH PARTNER profile, verification | `uid`, `businessName`, `verificationStatus`, `documents[]` (Storage paths), `specialisations[]`, `serviceAreas[]`, `shop{address,geo,hours}`, `trustScore`, `ratingAvg`, `ratingCount` |
| `serviceCategories` | Appliance categories/config | `name`, `type ('home'|'shop')`, `appliances[]` |
| `serviceRequests` | Customer problem report | `customerId`, `applianceType`, `problem`, `mediaPaths[]`, `serviceMethod ('home'|'shop')`, `estimateRange`, `status` |
| `bookings` | Scheduled service | `serviceRequestId`, `customerId`, `techPartnerId`, `slot{start,end}`, `status` (Pending → … → Completed / Cancelled / Disputed), `statusHistory[]` |
| `jobCards` | Diagnosis & repair record | `bookingId`, `diagnosis`, `partsUsed[]`, `timestamps{arrived,diagnosisEnd,repairEnd}`, `warranty{until,terms}`, `applianceId` |
| `appliances` (future) | Digital service history per appliance | `customerId`, `type`, `brand`, `model`, links to `jobCards` |
| `payments` | Transactions | `bookingId`, `amount (paise)`, `currency 'INR'`, `gateway`, `gatewayOrderId`, `status`, `refunds[]` (verified server-side) |
| `reviews` | Verified reviews | `bookingId`, `customerId`, `techPartnerId`, `ratings{quality,professionalism,punctuality,communication,overall}`, `text`, `moderationStatus` |
| `notifications` | In-app notifications | `userId`, `type`, `payload`, `readAt` |
| `conversations` / `messages` | Chat | `participants[]`, `lastMessage`; `messages` as a subcollection |
| `addresses` | Saved addresses | `userId`, `label`, `geo` |
| `auditLogs` | Admin/security events | `actorUid`, `action`, `targetPath`, `at` |

Relationships: `customers` ↔ `serviceRequests` ↔ `bookings` ↔ `jobCards` ↔ `payments`, and `techPartners` ↔ `bookings` / `reviews`. Store ids, denormalise only display fields you list often (e.g. `customerName` on a booking).

## Security rules - to extend per module

Current rules deny everything except self-read of `users/{uid}`. When a module needs direct client access (chat, live location), add a narrow rule for that collection only, derive role from the `users/{uid}` document (or custom claims set by the backend), and document it here. Always add tests with the Firebase emulator before deploying new rules.
