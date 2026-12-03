import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { apiClient, apiRequest } from '@/lib/apiClient';
import type { UserProfile } from '@/types/api';

export interface OnboardingInput {
  displayName: string;
  businessName: string;
  city: string;
  state: string;
}

export const authService = {
  signIn: (email: string, password: string) => signInWithEmailAndPassword(auth, email, password),

  async register(email: string, password: string, displayName: string): Promise<User> {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName });
    // Email verification is part of the foundation. Enforcement on the API is controlled by
    // REQUIRE_VERIFIED_EMAIL in server/.env.
    await sendEmailVerification(credential.user);
    return credential.user;
  },

  sendPasswordReset: (email: string) => sendPasswordResetEmail(auth, email),
  resendVerification: (user: User) => sendEmailVerification(user),
  signOut: () => signOut(auth),

  /** Returns null when the user has not completed onboarding yet (API answers 404). */
  async fetchProfile(): Promise<UserProfile | null> {
    try {
      const { data } = await apiRequest<UserProfile>(() => apiClient.get('/auth/me'));
      return data;
    } catch (error) {
      if (error instanceof Error && 'status' in error && (error as { status: number }).status === 404) {
        return null;
      }
      throw error;
    }
  },

  async bootstrap(input: OnboardingInput): Promise<UserProfile> {
    const { data } = await apiRequest<UserProfile>(() => apiClient.post('/auth/bootstrap', input));
    return data;
  },
};
