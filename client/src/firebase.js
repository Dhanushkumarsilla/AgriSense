import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const cleanEnv = (val) => {
  if (!val) return '';
  return String(val).trim().replace(/^["']|["']$/g, '').replace(/,$/, '').trim();
};

const apiKey = cleanEnv(import.meta.env.VITE_FIREBASE_API_KEY);
const projectId = cleanEnv(import.meta.env.VITE_FIREBASE_PROJECT_ID);

// Checks whether valid production Firebase environment keys are configured
export const isFirebaseConfigured = Boolean(
  apiKey &&
  projectId &&
  apiKey !== 'your_firebase_api_key' &&
  !apiKey.startsWith('your_')
);

// Firebase configuration for Web Client SDK
const firebaseConfig = {
  apiKey: apiKey || 'AIzaSyAgrisenseDevelopmentKeyPlaceholder123',
  authDomain: cleanEnv(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN) || `${projectId || 'agrisense-8634e'}.firebaseapp.com`,
  projectId: projectId || 'agrisense-8634e',
  storageBucket: cleanEnv(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET) || `${projectId || 'agrisense-8634e'}.firebasestorage.app`,
  messagingSenderId: cleanEnv(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID) || '778125720382',
  appId: cleanEnv(import.meta.env.VITE_FIREBASE_APP_ID) || '1:778125720382:web:c30b2f820d4659298f0a6f'
};

let app;
let auth = null;
let db = null;

try {
  app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
  auth = getAuth(app);
  db = getFirestore(app);
} catch (error) {
  console.warn('Firebase initial load note:', error.message);
}

export { auth, db };
export default app;
