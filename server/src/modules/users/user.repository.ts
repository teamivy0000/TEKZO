import { getDb } from '../../config/firebase.js';
import type { Business, UserProfile } from './user.types.js';

export interface UserRepository {
  findByUid(uid: string): Promise<UserProfile | null>;
  createUserWithBusiness(user: UserProfile, business: Business): Promise<void>;
}

export class FirestoreUserRepository implements UserRepository {
  private users() {
    return getDb().collection('users');
  }

  async findByUid(uid: string): Promise<UserProfile | null> {
    const snap = await this.users().doc(uid).get();
    return snap.exists ? (snap.data() as UserProfile) : null;
  }

  /** Creates the user profile and its business atomically. */
  async createUserWithBusiness(user: UserProfile, business: Business): Promise<void> {
    const db = getDb();
    const batch = db.batch();
    batch.set(db.collection('businesses').doc(business.id), business);
    batch.set(this.users().doc(user.uid), user);
    await batch.commit();
  }
}

export const userRepository: UserRepository = new FirestoreUserRepository();
