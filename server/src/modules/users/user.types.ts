import type { UserRole } from '../../types/auth.js';

/** Firestore document: users/{uid} */
export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  businessId: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Firestore document: businesses/{businessId} */
export interface Business {
  id: string;
  name: string;
  ownerUid: string;
  city: string;
  state: string;
  createdAt: string;
  updatedAt: string;
}
