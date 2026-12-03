import { cert, applicationDefault, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { env } from './env.js';

let app: App | undefined;

// Our Firestore database is named "tekzo" (not "(default)").
// Tests use the emulator, which uses the default database.
const FIRESTORE_DATABASE_ID =
  env.NODE_ENV === 'test' ? '(default)' : (process.env.FIRESTORE_DATABASE_ID ?? 'tekzo');

function getFirebaseApp(): App {
  if (app) return app;

  // Safety net: automated tests must never touch a real Firebase project.
  if (env.NODE_ENV === 'test' && !env.FIRESTORE_EMULATOR_HOST) {
    throw new Error(
      'Refusing to initialise Firebase Admin in the test environment without the Firestore emulator.',
    );
  }

  const existing = getApps()[0];
  if (existing) {
    app = existing;
    return app;
  }

  const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = env;

  if (FIREBASE_PROJECT_ID && FIREBASE_CLIENT_EMAIL && FIREBASE_PRIVATE_KEY) {
    app = initializeApp({
      credential: cert({
        projectId: FIREBASE_PROJECT_ID,
        clientEmail: FIREBASE_CLIENT_EMAIL,
        // .env files store newlines as the two characters "\n"
        privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      }),
      projectId: FIREBASE_PROJECT_ID,
    });
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    app = initializeApp({ credential: applicationDefault(), projectId: FIREBASE_PROJECT_ID });
  } else if (env.FIRESTORE_EMULATOR_HOST || env.FIREBASE_AUTH_EMULATOR_HOST) {
    app = initializeApp({ projectId: FIREBASE_PROJECT_ID ?? 'demo-tekzo' });
  } else {
    throw new Error(
      'Firebase Admin credentials are missing. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and ' +
        'FIREBASE_PRIVATE_KEY in server/.env (see server/.env.example).',
    );
  }

  return app;
}

export function getDb(): Firestore {
  return getFirestore(getFirebaseApp(), FIRESTORE_DATABASE_ID);
}

export function getAdminAuth(): Auth {
  return getAuth(getFirebaseApp());
}
