import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';

admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  }),
});

try {
  const db = getFirestore(admin.app(), 'tekzo');
  const snap = await db.collection('users').limit(1).get();
  console.log('✅ FIRESTORE OK. Docs found:', snap.size);
} catch (e) {
  console.log('❌ CODE:', e.code);
  console.log('❌ MESSAGE:', e.message);
}
