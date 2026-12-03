# TEKZO

**Appliance service management platform** · built by team **IVY** (Innovation, Vision, Yield)

TEKZO turns traditional appliance repair businesses into organised, digitally empowered ones: one platform for customers, service requests, **TECH PARTNERS**, jobs, payments and follow-ups. Initial market: Hyderabad, Telangana, India (INR ₹, `en-IN`, IST).

> **Status: base project (v0.1).** Authentication, the API foundation, the design system, the dashboard shell and a fully functional **Customers** module are implemented. Every other module (TECH FINDER, Bookings, Payments, ...) is a clearly labelled **placeholder** with routes, navigation and folders ready. See [What works today](#what-works-today).

## Mission

SIMPLIFY daily operations · ORGANISE every customer and service record · AUTOMATE follow-ups · CONNECT owners, TECH PARTNERS and customers · GROW productivity and revenue.

## What works today

| Area | State |
| --- | --- |
| Firebase Auth: register, email verification email, login, logout, password reset, auth state | Implemented |
| Onboarding: first login creates a profile + business (you become `admin`) | Implemented |
| Protected routes + role-based access (UI and API) | Implemented |
| Express API: Helmet, CORS, rate limiting, Pino logging, Zod validation, error handling, Firebase ID-token verification | Implemented |
| **Customers**: create, list, view, edit, delete (with confirmation), search, filter, sort, pagination, validation, loading/empty/error states, toasts | Implemented |
| Design system (tokens, UI kit), collapsible sidebar, navbar, responsive layout, Motion animations | Implemented |
| Dashboard | Partly live: customer counts, status chart and recent customers are real. Bookings, revenue, activity are marked "Soon" |
| Firestore rules, indexes, emulator config | Implemented |
| TECH FINDER, TECH PARTNERS, Service Requests, Bookings, Job Cards, Payments, Tracking, Reviews, Communication, Notifications, Reports, Profile, Settings, Support | **Placeholders only** (no fake functionality) |

> Honesty note: this code was written without the ability to run `npm install` in the build environment, so on day one please run the verification commands in [Verify your setup](#verify-your-setup) and fix anything your Node/package versions surface.

## Technology stack

- **Frontend:** React 19, Vite, TypeScript (strict), Tailwind CSS v4, Motion (`motion/react`), React Router, Axios, React Hook Form, Zod, Firebase Web SDK, Lucide React
- **Backend:** Node.js (LTS), Express 5, TypeScript (strict), Firebase Admin SDK, Zod, Helmet, CORS, express-rate-limit, Pino, dotenv, tsx, Vitest, Supertest
- **Data:** Firebase Authentication, Cloud Firestore (Firebase Storage later, when uploads are needed)

## Architecture

```
Browser (React)  ──Firebase Auth──►  Firebase Authentication
      │  Axios (adds ID token)
      ▼
Express API  /api/v1/*   verifies ID token → loads role + business from Firestore → validates → service → repository
      │  Firebase Admin SDK
      ▼
Cloud Firestore   (clients never read/write business data directly; rules deny everything)
```

Key rules: roles are **never** trusted from the client; every record belongs to a business (`businessId`) and every query is scoped to the caller's business; the frontend talks only to the API for business data. Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Folder structure

```
tekzo/
├── client/            React app (Vite)
│   └── src/
│       ├── components/{ui,layout,common,dashboard}
│       ├── features/customers/{components,hooks,services,schemas,types,utils}   ← reference feature
│       ├── pages/{auth,dashboard,customers,tech-finder,...}
│       ├── contexts/ lib/ routes/ services/ styles/ types/ utils/ hooks/
├── server/            Express API
│   ├── src/{config,middleware,modules,routes,services,utils,types}
│   │   └── modules/customers/{routes,controller,service,repository,schema,types}  ← reference module
│   └── tests/
├── firebase/          firestore.rules, firestore.indexes.json, firebase.json
└── docs/              ARCHITECTURE, API, DATABASE, DEVELOPMENT
```

## Prerequisites

- Node.js **20.19+** (22 LTS recommended) and npm 10+
- A Firebase project (free Spark plan is enough for development)
- Optional: Firebase CLI (`npm i -g firebase-tools`) for rules deployment and emulators

## Installation

```bash
git clone <your-repo-url> tekzo   # or extract the zip
cd tekzo
npm install                       # installs client + server (npm workspaces)
cp client/.env.example client/.env
cp server/.env.example server/.env
```

Windows PowerShell: use `Copy-Item client/.env.example client/.env` and `Copy-Item server/.env.example server/.env`.

## Firebase setup

1. Go to the [Firebase console](https://console.firebase.google.com) → **Add project**.
2. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable.**
3. **Build → Firestore Database → Create database** (start in *production mode*; our rules deny client access anyway). Pick a nearby region such as `asia-south1` (Mumbai) or `asia-south2` (Delhi).
4. **Project settings → General → Your apps → Web app (`</>`)** → register an app and copy the config values into `client/.env` (`VITE_FIREBASE_*`).
5. **Project settings → Service accounts → Generate new private key.** Open the downloaded JSON and copy into `server/.env`:
   - `FIREBASE_PROJECT_ID` ← `project_id`
   - `FIREBASE_CLIENT_EMAIL` ← `client_email`
   - `FIREBASE_PRIVATE_KEY` ← `private_key` (keep the quotes and the `\n` sequences)
   - **Never commit this file or `server/.env`.** (`.gitignore` already excludes them.)
6. Deploy the security rules and indexes:
   ```bash
   cd firebase
   npx firebase-tools login
   npx firebase-tools use <your-project-id>
   npx firebase-tools deploy --only firestore:rules,firestore:indexes
   ```
7. Storage: not needed yet. When you add uploads, check the current Firebase plan/pricing requirements for Cloud Storage before enabling it.

### Optional: use the emulators (no real data touched)

```bash
cd firebase && npx firebase-tools emulators:start --only auth,firestore
```
Then set in `server/.env`: `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080`, `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099`, `FIREBASE_PROJECT_ID=demo-tekzo`, and in `client/.env`: `VITE_USE_AUTH_EMULATOR=true`.

## Environment configuration

| File | Variable | Purpose |
| --- | --- | --- |
| `client/.env` | `VITE_FIREBASE_*` | Public Firebase **web** config |
| `client/.env` | `VITE_API_BASE_URL` | API base (default `/api/v1`, proxied to `localhost:5000` in dev) |
| `server/.env` | `PORT`, `CORS_ORIGINS` | Server port and allowed browser origins |
| `server/.env` | `FIREBASE_PROJECT_ID/CLIENT_EMAIL/PRIVATE_KEY` | Admin SDK credentials (**secret**) |
| `server/.env` | `REQUIRE_VERIFIED_EMAIL` | `true` blocks API access until the email is verified |
| `server/.env` | `RATE_LIMIT_*`, `LOG_LEVEL` | Rate limiting and logging |

## Development commands

```bash
npm run dev            # API (http://localhost:5000) + web app (http://localhost:5173)
npm run dev:server     # API only
npm run dev:client     # web app only
npm run lint           # ESLint
npm run format         # Prettier
```

## Build commands

```bash
npm run build          # server (tsc → server/dist) then client (vite → client/dist)
npm run start -w server
```

## Testing commands

```bash
npm run test -w server   # Vitest + Supertest, fully in-memory, never touches Firebase
npm run test -w client   # unit tests for utilities
npm run typecheck        # strict TypeScript for both packages
```

Server tests cover: customer create / retrieve / update / delete, invalid input, unauthenticated access (401), unauthorised access (403), missing records (404), tenant isolation, and error responses. Tests use injected in-memory repositories, and the Firebase initialiser refuses to run in the test environment without an emulator.

## Verify your setup

After `npm install` and filling the `.env` files, run in order and confirm each passes:

1. `npm run typecheck`
2. `npm run test -w server`
3. `npm run dev`, open http://localhost:5173, **Create account** → onboarding → **Customers → Add customer**, then edit, search and delete one. This exercises browser → API → Firestore end to end.

## Deployment

- **API:** any Node host (Cloud Run, Render, Railway, ...). Build with `npm run build -w server`, start with `npm run start -w server`. Set the `server/.env` variables as host secrets and set `CORS_ORIGINS` to your web origin.
- **Web:** `npm run build -w client`, host `client/dist` (Firebase Hosting, Netlify, Vercel). Set `VITE_API_BASE_URL` to the deployed API URL (e.g. `https://api.example.com/api/v1`) at build time.
- **Firestore rules/indexes:** `firebase deploy --only firestore:rules,firestore:indexes` from `firebase/`.

## API documentation

See [docs/API.md](docs/API.md). Database design: [docs/DATABASE.md](docs/DATABASE.md). Team workflow: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## How to add a new module

The Customers module is the template. See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md#adding-a-new-module) for the step-by-step checklist (server module → register router → client feature → pages → navigation → tests → docs).

## Recommended roadmap (from the IVY planning notes)

Priority: (1) **TECH PARTNER verification** (critical), (2) **Smart Repair Cost Estimator**, (3) **TECH PARTNER Trust Score**, (4) **Digital Service History** per appliance, then warranty tracking, spare parts, maintenance subscriptions, analytics, emergency booking, support chatbot and referrals. Keep the three experiences (**Customer**, **TECH PARTNER**, **Admin**) as separate UIs sharing this backend.
#   T E K Z O  
 