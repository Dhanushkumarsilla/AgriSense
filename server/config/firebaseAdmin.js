const admin = require('firebase-admin');

/**
 * Firebase Admin SDK Initialization
 * Prepared structure for server-side verification and administration.
 * Does not require live credentials during initial MVP setup.
 */
let adminApp = null;
let adminAuth = null;
let adminDb = null;

try {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
    adminApp = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    adminAuth = admin.auth();
    adminDb = admin.firestore();
    console.log('Firebase Admin SDK initialized with service account key.');
  } else if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
    adminApp = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
      })
    });
    adminAuth = admin.auth();
    adminDb = admin.firestore();
    console.log('Firebase Admin SDK initialized with environment credentials.');
  } else {
    console.log('Notice: Firebase Admin SDK credentials not provided in server .env (Prepared for future backend admin tasks).');
  }
} catch (error) {
  console.warn('Firebase Admin SDK initialization skipped or failed:', error.message);
}

module.exports = {
  admin,
  adminApp,
  adminAuth,
  adminDb
};
