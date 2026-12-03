import { getFirestoreDb } from '../config/firebase';

/**
 * Sync or create user profile in Firestore.
 * Firestore is dynamically imported on first use so it stays off the initial
 * bundle; see config/firebase.js.
 */
export const syncUserProfileFirestore = async (user, additionalData = {}) => {
  if (!user?.uid && !user?.id) return;
  const uid = user.uid || String(user.id);

  const [{ doc, setDoc, serverTimestamp }, db] = await Promise.all([
    import('firebase/firestore'),
    getFirestoreDb()
  ]);

  const userRef = doc(db, 'users', uid);
  const profileData = {
    uid,
    name: user.name || user.displayName || 'User',
    email: user.email || '',
    role: user.role || additionalData.role || 'student',
    profileImage: user.photoURL || user.profileImage || '',
    updatedAt: serverTimestamp(),
    ...additionalData
  };

  await setDoc(userRef, profileData, { merge: true });
  return profileData;
};

/** Fetch user profile from Firestore */
export const getUserProfileFirestore = async (uid) => {
  const [{ doc, getDoc }, db] = await Promise.all([
    import('firebase/firestore'),
    getFirestoreDb()
  ]);
  const docSnap = await getDoc(doc(db, 'users', uid));
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() };
  }
  return null;
};
