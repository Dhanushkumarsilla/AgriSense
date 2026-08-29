const { adminDb, admin } = require('./config/firebaseAdmin');

const DEMO_ALERTS = [
  {
    id: 'alert_rice_bph_01',
    region: 'Telangana',
    cropType: 'Rice',
    disease: 'Brown Plant Hopper (BPH)',
    severity: 'Moderate',
    description: 'Moderate incidence of Brown Plant Hopper reported in irrigated paddy tracts. Inspect the base of tillers for hoppers.',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'alert_tomato_blight_02',
    region: 'Andhra Pradesh',
    cropType: 'Tomato',
    disease: 'Early Blight',
    severity: 'High',
    description: 'Elevated humidity and morning dew favoring early blight lesion expansion on lower tomato leaves. Ensure good row aeration.',
    createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'alert_cotton_whitefly_03',
    region: 'Telangana',
    cropType: 'Cotton',
    disease: 'Whitefly Infestation',
    severity: 'Low',
    description: 'Localized low-level presence of whiteflies on young cotton shoots. Install yellow sticky traps across field borders.',
    createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString()
  }
];

// In-memory alerts store for development fallback
const fallbackAlerts = new Map(DEMO_ALERTS.map(a => [a.id, a]));

/**
 * Seeds demo alerts into Firestore if available.
 */
async function seedAlerts() {
  if (!adminDb) {
    return DEMO_ALERTS;
  }

  try {
    for (const alert of DEMO_ALERTS) {
      await adminDb.collection('alerts').doc(alert.id).set({
        ...alert,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
    }
    console.log('Demo alerts successfully synced to Firestore.');
  } catch (err) {
    console.warn('Note: Could not seed alerts to Firestore (using fallback):', err.message);
  }

  return DEMO_ALERTS;
}

module.exports = {
  DEMO_ALERTS,
  fallbackAlerts,
  seedAlerts
};
