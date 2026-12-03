import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { authService, type OnboardingInput } from '@/services/authService';
import { getErrorMessage } from '@/lib/apiClient';
import type { UserProfile } from '@/types/api';

/**
 * loading          - resolving Firebase session / profile
 * signed-out       - no Firebase user
 * needs-onboarding - Firebase user exists but has no TEKZO profile / business yet
 * ready            - fully set up
 * error            - profile could not be loaded (e.g. API offline)
 */
export type AuthStatus = 'loading' | 'signed-out' | 'needs-onboarding' | 'ready' | 'error';

interface AuthContextValue {
  status: AuthStatus;
  firebaseUser: User | null;
  profile: UserProfile | null;
  errorMessage: string | null;
  completeOnboarding: (input: OnboardingInput) => Promise<void>;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    try {
      const loaded = await authService.fetchProfile();
      setProfile(loaded);
      setErrorMessage(null);
      setStatus(loaded ? 'ready' : 'needs-onboarding');
    } catch (error) {
      setProfile(null);
      setErrorMessage(getErrorMessage(error));
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      if (!user) {
        setProfile(null);
        setStatus('signed-out');
        return;
      }
      setStatus('loading');
      void loadProfile();
    });
  }, [loadProfile]);

  const completeOnboarding = useCallback(async (input: OnboardingInput) => {
    const created = await authService.bootstrap(input);
    setProfile(created);
    setStatus('ready');
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      firebaseUser,
      profile,
      errorMessage,
      completeOnboarding,
      refreshProfile: loadProfile,
      signOut: authService.signOut,
    }),
    [status, firebaseUser, profile, errorMessage, completeOnboarding, loadProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
