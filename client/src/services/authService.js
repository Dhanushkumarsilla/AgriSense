import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../firebase';
import { createFarmerProfile } from './firestoreService';

/**
 * Converts Firebase auth error codes into farmer-friendly error messages.
 */
export function formatAuthError(error) {
  if (!error) return 'An error occurred. Please try again.';
  const code = error.code || '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Please check your email and password.';
    case 'auth/email-already-in-use':
      return 'This account already exists.';
    case 'auth/weak-password':
      return 'Please choose a stronger password (at least 6 characters).';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again in a few moments.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact support.';
    case 'auth/api-key-not-valid':
    case 'auth/invalid-api-key':
      return 'Firebase API key is invalid or not yet configured in client/.env.';
    default:
      return error.message || 'Authentication error. Please try again.';
  }
}

/**
 * Registers a new farmer with email, password, and display name.
 */
export async function signUp(email, password, name = '', preferredLanguage = 'en') {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase credentials not configured yet. Please add your VITE_FIREBASE_* keys in client/.env.');
  }

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    if (name) {
      await updateProfile(user, { displayName: name });
    }

    // Initialize the farmer document in Firestore
    try {
      await createFarmerProfile(user.uid, {
        name: name || user.email.split('@')[0],
        email: user.email,
        preferredLanguage: preferredLanguage
      });
    } catch (profileErr) {
      console.warn('Note: Profile creation in Firestore will sync when online:', profileErr.message);
    }

    return user;
  } catch (error) {
    const friendlyMessage = formatAuthError(error);
    const customError = new Error(friendlyMessage);
    customError.code = error.code;
    throw customError;
  }
}

/**
 * Signs in an existing farmer.
 */
export async function login(email, password) {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase credentials not configured yet. Please add your VITE_FIREBASE_* keys in client/.env.');
  }

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    const friendlyMessage = formatAuthError(error);
    const customError = new Error(friendlyMessage);
    customError.code = error.code;
    throw customError;
  }
}

/**
 * Signs out the current farmer.
 */
export async function logout() {
  if (!auth) return;
  try {
    await signOut(auth);
  } catch (error) {
    const friendlyMessage = formatAuthError(error);
    throw new Error(friendlyMessage);
  }
}

/**
 * Returns the current authenticated user synchronously.
 */
export function getCurrentUser() {
  return auth ? auth.currentUser : null;
}

/**
 * Subscribes to authentication state changes.
 */
export function onAuthChange(callback) {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}
