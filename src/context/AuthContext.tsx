import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_OWNER_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

export type AdminRole = 'owner' | 'manager' | null;

interface AuthContextValue {
  authReady: boolean;
  user: User | null;
  isAuthorizedAdmin: boolean;
  adminRole: AdminRole;
  checkingAccess: boolean;
  authError: string;
  authNotice: string;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (fullName: string, email: string, password: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  signOutUser: () => Promise<void>;
  recheckAccess: () => Promise<void>;
  clearAuthMessages: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in Firebase Console. Use Google Sign-In below, or enable Email/Password under Firebase Authentication → Sign-in method.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Switch to Sign In instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Incorrect email or password. Please check your credentials and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment before trying again.';
    default:
      return 'Authentication could not be completed. Please try again.';
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [adminRole, setAdminRole] = useState<AdminRole>(null);
  const [checkingAccess, setCheckingAccess] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');

  const verifyUserAdminAccess = useCallback(async (currentUser: User | null) => {
    if (!currentUser || !currentUser.email || !currentUser.emailVerified) {
      setIsAuthorizedAdmin(false);
      setAdminRole(null);
      return;
    }

    const normalizedEmail = currentUser.email.toLowerCase();
    if (normalizedEmail === BOOTSTRAPPED_OWNER_EMAIL) {
      setIsAuthorizedAdmin(true);
      setAdminRole('owner');
      return;
    }

    setCheckingAccess(true);
    const adminDocPath = `adminsByEmail/${normalizedEmail}`;
    try {
      const snap = await getDoc(doc(db, 'adminsByEmail', normalizedEmail));
      if (snap.exists()) {
        const data = snap.data() as { role?: 'owner' | 'manager' };
        setIsAuthorizedAdmin(true);
        setAdminRole(data.role === 'owner' ? 'owner' : 'manager');
      } else {
        setIsAuthorizedAdmin(false);
        setAdminRole(null);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, adminDocPath);
    } finally {
      setCheckingAccess(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError('');
      try {
        await verifyUserAdminAccess(nextUser);
      } catch {
        setAuthError('Unable to verify owner permissions right now.');
        setIsAuthorizedAdmin(false);
        setAdminRole(null);
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, [verifyUserAdminAccess]);

  const clearAuthMessages = useCallback(() => {
    setAuthError('');
    setAuthNotice('');
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError('');
    setAuthNotice('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      if (!message.includes('popup-closed-by-user')) {
        setAuthError(mapFirebaseAuthError(error));
      }
    }
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    setAuthError('');
    setAuthNotice('');
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error));
    }
  }, []);

  const registerWithEmail = useCallback(
    async (fullName: string, email: string, password: string) => {
      setAuthError('');
      setAuthNotice('');
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (fullName.trim()) {
          await updateProfile(cred.user, { displayName: fullName.trim() });
        }
        await sendEmailVerification(cred.user);
        setAuthNotice(
          `Account created! We sent a verification link to ${email.trim()}. Please verify your email, then tap Re-check Access.`
        );
      } catch (error) {
        setAuthError(mapFirebaseAuthError(error));
      }
    },
    []
  );

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) return;
    setAuthError('');
    setAuthNotice('');
    try {
      await sendEmailVerification(auth.currentUser);
      setAuthNotice(`Verification email sent to ${auth.currentUser.email}.`);
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error));
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError('');
    setAuthNotice('');
    await signOut(auth);
    setIsAuthorizedAdmin(false);
    setAdminRole(null);
  }, []);

  const recheckAccess = useCallback(async () => {
    if (!auth.currentUser) return;
    setAuthError('');
    await reload(auth.currentUser);
    setUser(auth.currentUser);
    await verifyUserAdminAccess(auth.currentUser);
  }, [verifyUserAdminAccess]);

  return (
    <AuthContext.Provider
      value={{
        authReady,
        user,
        isAuthorizedAdmin,
        adminRole,
        checkingAccess,
        authError,
        authNotice,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        resendVerificationEmail,
        signOutUser,
        recheckAccess,
        clearAuthMessages,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
