import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
} from 'firebase/auth';
import Cookies from 'js-cookie';
import { auth, googleProvider, appleProvider } from '@/lib/firebase';
import { ROLES } from '@/lib/constants/roles';
import { ensureUserDocument } from '@/features/users/services/userService';

export function getAuthErrorMessage(code) {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Choose a stronger password (at least 6 characters).';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment before trying again.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in window was closed before completing.';
    default:
      return 'Unable to complete authentication. Please try again.';
  }
}

export async function loginWithEmail({ email, password, rememberMe = true }) {
  await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const token = await credential.user.getIdToken();
  Cookies.set('firebase-auth-token', token, rememberMe ? { expires: 7 } : undefined);

  try {
    await ensureUserDocument(credential.user);
  } catch (err) {
    console.error('Unable to sync Firestore user profile on login:', err);
  }

  return credential.user;
}

export async function registerWithEmail({
  firstName,
  lastName,
  email,
  password,
  neighborhood = '',
  role = ROLES.DONOR,
}) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const displayName = `${firstName} ${lastName}`.trim() || email.split('@')[0];

  await updateProfile(credential.user, { displayName });
  const token = await credential.user.getIdToken();
  Cookies.set('firebase-auth-token', token, { expires: 7 });

  await ensureUserDocument(credential.user, {
    displayName,
    email,
    role,
    neighborhood: String(neighborhood || '').trim(),
    bio: '',
  });

  return credential.user;
}

export async function signInWithProvider(providerName, rememberMe = true) {
  const provider = providerName === 'Apple' ? appleProvider : googleProvider;
  await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
  const credential = await signInWithPopup(auth, provider);
  const token = await credential.user.getIdToken();
  Cookies.set('firebase-auth-token', token, rememberMe ? { expires: 7 } : undefined);

  try {
    await ensureUserDocument(credential.user);
  } catch (err) {
    console.error('Unable to sync Firestore user profile on provider sign-in:', err);
  }

  return credential.user;
}

export async function requestPasswordReset(email) {
  await sendPasswordResetEmail(auth, email);
}

export async function logoutUser() {
  await signOut(auth);
  Cookies.remove('firebase-auth-token');
}
