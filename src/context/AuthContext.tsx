import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import * as Network from 'expo-network';
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { DEFAULT_PRODUCT_LIMIT, UserProfile } from '../types/models';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  initializing: boolean;
  loading: boolean;
  error: string | null;
  clearError: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateDisplayName: (name: string) => Promise<void>;
  refreshProfile: () => Promise<UserProfile | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapFirebaseAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please check and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Please choose a stronger password (at least 6 characters).';
    case 'auth/user-disabled':
      return 'Your account has been suspended. Please contact your administrator.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'No internet connection. Please connect to the internet and try again.';
    default:
      return 'Unable to sign in right now. Please check your connection and try again.';
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const registeringRef = useRef(false);

  const clearError = useCallback(() => setError(null), []);

  const handleResolvedProfile = useCallback(
    (data: UserProfile | null, fromCache = false): UserProfile | null => {
      if (!data) {
        if (registeringRef.current || fromCache) return null;
        setProfile(null);
        setError('Your account is no longer active. Please contact your administrator.');
        void signOut(auth);
        return null;
      }

      if (data.status === 'suspended') {
        setProfile(data);
        setError('Your account has been suspended. Please contact your administrator.');
        void signOut(auth);
        return null;
      }

      setProfile(data);
      return data;
    },
    []
  );

  useEffect(() => {
    let unsubProfile: (() => void) | null = null;
    let initTimer: ReturnType<typeof setTimeout> | null = null;

    const finishInit = () => {
      if (initTimer) {
        clearTimeout(initTimer);
        initTimer = null;
      }
      setInitializing(false);
    };

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }
      if (initTimer) {
        clearTimeout(initTimer);
        initTimer = null;
      }

      setUser(firebaseUser);
      if (!firebaseUser) {
        setProfile(null);
        finishInit();
        return;
      }

      // Avoid hanging the splash screen when launching completely offline.
      void Network.getNetworkStateAsync()
        .then((net) => {
          if (net.isConnected === false || net.isInternetReachable === false) {
            finishInit();
          }
        })
        .catch(() => undefined);

      initTimer = setTimeout(finishInit, 3000);

      const userRef = doc(db, 'users', firebaseUser.uid);
      unsubProfile = onSnapshot(
        userRef,
        (snap) => {
          if (snap.exists()) {
            handleResolvedProfile(snap.data() as UserProfile, snap.metadata.fromCache);
            finishInit();
            return;
          }

          if (!registeringRef.current && !snap.metadata.fromCache) {
            handleResolvedProfile(null, false);
            finishInit();
          } else if (!registeringRef.current) {
            // Cached empty read: wait briefly for server snapshot or timeout.
            void getDoc(userRef)
              .then((serverSnap) => {
                handleResolvedProfile(
                  serverSnap.exists() ? (serverSnap.data() as UserProfile) : null,
                  serverSnap.metadata.fromCache
                );
              })
              .catch(() => undefined)
              .finally(finishInit);
          }
        },
        (err) => {
          console.warn('Error listening to user profile:', err);
          finishInit();
        }
      );
    });

    return () => {
      if (unsubProfile) unsubProfile();
      if (initTimer) clearTimeout(initTimer);
      unsubscribe();
    };
  }, [handleResolvedProfile]);

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      const msg = mapFirebaseAuthError(err);
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    setLoading(true);
    setError(null);
    registeringRef.current = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const cleanName = name.trim();
      await updateProfile(cred.user, { displayName: cleanName });

      const newProfile: UserProfile = {
        uid: cred.user.uid,
        name: cleanName,
        email: email.trim().toLowerCase(),
        role: 'owner',
        photoURL: null,
        status: 'active',
        stockAccess: 'pending',
        productLimit: DEFAULT_PRODUCT_LIMIT,
        productCount: 0,
      };

      await setDoc(doc(db, 'users', cred.user.uid), {
        ...newProfile,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setProfile(newProfile);
    } catch (err) {
      const msg = mapFirebaseAuthError(err);
      setError(msg);
      throw new Error(msg);
    } finally {
      registeringRef.current = false;
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await signOut(auth);
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    setLoading(true);
    setError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      const msg = mapFirebaseAuthError(err);
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateDisplayName = useCallback(
    async (name: string) => {
      if (!user) return;
      setLoading(true);
      setError(null);
      try {
        const cleanName = name.trim();
        await updateProfile(user, { displayName: cleanName });
        await updateDoc(doc(db, 'users', user.uid), {
          name: cleanName,
          updatedAt: serverTimestamp(),
        });
        setProfile((prev) => (prev ? { ...prev, name: cleanName } : prev));
      } catch (err) {
        const msg = mapFirebaseAuthError(err);
        setError(msg);
        throw new Error(msg);
      } finally {
        setLoading(false);
      }
    },
    [user]
  );

  const refreshProfile = useCallback(async (): Promise<UserProfile | null> => {
    if (!auth.currentUser) return null;
    try {
      const snap = await getDoc(doc(db, 'users', auth.currentUser.uid));
      return handleResolvedProfile(
        snap.exists() ? (snap.data() as UserProfile) : null,
        false
      );
    } catch {
      return null;
    }
  }, [handleResolvedProfile]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      initializing,
      loading,
      error,
      clearError,
      login,
      register,
      logout,
      resetPassword,
      updateDisplayName,
      refreshProfile,
    }),
    [
      user,
      profile,
      initializing,
      loading,
      error,
      clearError,
      login,
      register,
      logout,
      resetPassword,
      updateDisplayName,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
