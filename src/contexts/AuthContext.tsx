import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { ReactNode, createContext, useContext, useEffect, useState } from 'react';
import { OperationType, auth, db, googleProvider, handleFirestoreError } from '../firebase';
import { UserProfile } from '../types';

interface PendingProfileData {
  fullName: string;
  phone: string;
}

export const ADMIN_EMAIL = 'dattsai12345@gmail.com';

interface AuthContextValue {
  user: User | null;
  userProfile: UserProfile | null;
  authReady: boolean;
  isVerified: boolean;
  isAdmin: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (
    fullName: string,
    phone: string,
    email: string,
    password: string
  ) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshVerificationStatus: () => Promise<boolean>;
  updateUserProfile: (fullName: string, phone: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const PENDING_PROFILE_KEY = 'wecare_pending_profile';

const AuthContext = createContext<AuthContextValue | null>(null);

function sanitizeProfileStrings(fullName: string, email: string, phone: string) {
  const safeName = fullName.trim().slice(0, 100);
  return {
    fullName: safeName.length >= 2 ? safeName : 'WeCare Patient',
    email: email.trim().slice(0, 150),
    phone: phone.trim().slice(0, 30),
  };
}

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [verificationTick, setVerificationTick] = useState(0);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setUserProfile(null);
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      return;
    }

    const userDocRef = doc(db, 'users', user.uid);
    const userPath = `users/${user.uid}`;

    const ensureUserProfileExists = async () => {
      try {
        const snap = await getDoc(userDocRef);
        if (!snap.exists()) {
          let pending: PendingProfileData | null = null;
          try {
            const raw = sessionStorage.getItem(PENDING_PROFILE_KEY);
            if (raw) {
              pending = JSON.parse(raw) as PendingProfileData;
              sessionStorage.removeItem(PENDING_PROFILE_KEY);
            }
          } catch {
            pending = null;
          }

          const { fullName, email, phone } = sanitizeProfileStrings(
            pending?.fullName || user.displayName || 'WeCare Patient',
            user.email || 'patient@wecarehospitals.org',
            pending?.phone || ''
          );

          await setDoc(userDocRef, {
            uid: user.uid,
            fullName,
            email,
            phone,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, userPath);
      }
    };

    void ensureUserProfileExists();

    const unsubscribeSnapshot = onSnapshot(
      userDocRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setUserProfile(snapshot.data() as UserProfile);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, userPath);
      }
    );

    return () => unsubscribeSnapshot();
  }, [authReady, user, user?.emailVerified, verificationTick]);

  const signInWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const signUpWithEmail = async (
    fullName: string,
    phone: string,
    email: string,
    password: string
  ) => {
    const cleanName = fullName.trim().slice(0, 100);
    const cleanPhone = phone.trim().slice(0, 30);

    try {
      sessionStorage.setItem(
        PENDING_PROFILE_KEY,
        JSON.stringify({ fullName: cleanName, phone: cleanPhone })
      );
    } catch {
      // Ignore storage fallback issues
    }

    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(credential.user, { displayName: cleanName });
    await sendEmailVerification(credential.user);
    setUser(auth.currentUser);
  };

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const resendVerificationEmail = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const refreshVerificationStatus = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    setUser(auth.currentUser);
    setVerificationTick((t) => t + 1);
    return Boolean(auth.currentUser.emailVerified);
  };

  const updateUserProfile = async (fullName: string, phone: string) => {
    if (!auth.currentUser || !auth.currentUser.emailVerified) return;
    const userPath = `users/${auth.currentUser.uid}`;
    const userDocRef = doc(db, 'users', auth.currentUser.uid);
    const { fullName: safeName, phone: safePhone } = sanitizeProfileStrings(
      fullName,
      auth.currentUser.email || '',
      phone
    );
    try {
      await updateDoc(userDocRef, {
        fullName: safeName,
        phone: safePhone,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    setUserProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        authReady,
        isVerified: Boolean(user?.emailVerified),
        isAdmin: Boolean(
          user &&
            user.emailVerified &&
            user.email?.toLowerCase() === ADMIN_EMAIL
        ),
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        resendVerificationEmail,
        refreshVerificationStatus,
        updateUserProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside FirebaseProvider');
  }
  return ctx;
}
