/**
 * Lazily-initialized Firebase.
 *
 * Nothing in `firebase/*` is pulled into the initial bundle. The Firebase app
 * and its auth/firestore modules are dynamically imported only when a Google
 * sign-in or Firestore sync actually happens. Signed-out visitors never pay
 * for the ~550 kB Firebase vendor chunk.
 */

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBor7DCwDASa4ZhMjqRcSPPGFvtTlLqsWI",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "loyal-synthesis-477817-e7.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "loyal-synthesis-477817-e7",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "loyal-synthesis-477817-e7.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "684722058461",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:684722058461:web:99fe73150e6d8bef66d734",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-D5QJKH1CLF"
};

const PENDING_GOOGLE_ROLE_KEY = 'edusetu_google_pending_role';

let appPromise = null;

export const getFirebaseApp = async () => {
  if (!appPromise) {
    appPromise = import('firebase/app').then(({ initializeApp }) => initializeApp(firebaseConfig));
  }
  return appPromise;
};

export const getFirebaseAuth = async () => {
  const app = await getFirebaseApp();
  const { getAuth } = await import('firebase/auth');
  return getAuth(app);
};

export const getFirestoreDb = async () => {
  const app = await getFirebaseApp();
  const { getFirestore } = await import('firebase/firestore');
  return getFirestore(app);
};

export const getPendingGoogleRole = () => {
  try {
    return sessionStorage.getItem(PENDING_GOOGLE_ROLE_KEY) || 'student';
  } catch {
    return 'student';
  }
};

export const clearPendingGoogleRole = () => {
  try {
    sessionStorage.removeItem(PENDING_GOOGLE_ROLE_KEY);
  } catch {
    // Ignore storage errors in restricted contexts
  }
};

/** True only while a Google-redirect sign-in round trip is in progress. */
export const hasPendingGoogleRedirect = () => {
  try {
    return sessionStorage.getItem(PENDING_GOOGLE_ROLE_KEY) !== null;
  } catch {
    return false;
  }
};

// Firebase Authentication Helpers: popup with fallback to redirect
export const signInWithGoogle = async (role = 'student') => {
  const [{ GoogleAuthProvider, signInWithPopup, signInWithRedirect }, auth] = await Promise.all([
    import('firebase/auth'),
    getFirebaseAuth()
  ]);

  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  try {
    return await signInWithPopup(auth, provider);
  } catch (popupErr) {
    const popupError = popupErr;
    console.warn('[Firebase Google Auth] Popup failed, checking fallback:', popupError);
    if (popupError.code === 'auth/internal-error' || popupError.code === 'auth/popup-blocked') {
      try {
        try {
          sessionStorage.setItem(PENDING_GOOGLE_ROLE_KEY, role);
        } catch {
          // Ignore storage errors
        }
        await signInWithRedirect(auth, provider);
        return { redirected: true };
      } catch (redirectErr) {
        clearPendingGoogleRole();
        throw popupErr;
      }
    }
    throw popupErr;
  }
};

export const getGoogleRedirectResult = async () => {
  const [{ getRedirectResult }, auth] = await Promise.all([
    import('firebase/auth'),
    getFirebaseAuth()
  ]);
  return getRedirectResult(auth);
};

// Firebase email/password helpers (optional; not used by the core HttpOnly-cookie flow)
export const loginWithEmailFirebase = async (email, password) => {
  const { signInWithEmailAndPassword } = await import('firebase/auth');
  return signInWithEmailAndPassword(await getFirebaseAuth(), email, password);
};

export const registerWithEmailFirebase = async (email, password) => {
  const { createUserWithEmailAndPassword } = await import('firebase/auth');
  return createUserWithEmailAndPassword(await getFirebaseAuth(), email, password);
};

export const resetPasswordFirebase = async (email) => {
  const { sendPasswordResetEmail } = await import('firebase/auth');
  return sendPasswordResetEmail(await getFirebaseAuth(), email);
};

export default getFirebaseApp;
