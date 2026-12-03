import { FirebaseError } from 'firebase/app';
import { isFirebaseConfigured } from '@/lib/firebase';
import { getErrorMessage } from '@/lib/apiClient';

export function describeAuthError(error: unknown): string {
  if (!isFirebaseConfigured) {
    return 'Firebase is not configured. Copy client/.env.example to client/.env and add your Firebase web config (see README).';
  }
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Incorrect email or password.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists. Try signing in.';
      case 'auth/weak-password':
        return 'Choose a stronger password (at least 8 characters).';
      case 'auth/too-many-requests':
        return 'Too many attempts. Please wait a moment and try again.';
      case 'auth/network-request-failed':
        return 'Network error. Check your connection and try again.';
      case 'auth/invalid-email':
        return 'Enter a valid email address.';
      default:
        return 'Authentication failed. Please try again.';
    }
  }
  return getErrorMessage(error);
}
