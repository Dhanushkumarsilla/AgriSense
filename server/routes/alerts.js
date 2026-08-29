const express = require('express');
const router = express.Router();
const { adminDb } = require('../config/firebaseAdmin');
const { fallbackAlerts, DEMO_ALERTS } = require('../seedAlerts');

/**
 * GET /api/alerts?region=&cropType=
 * Retrieves active regional pest & disease alerts with optional filtering.
 */
router.get('/', async (req, res) => {
  try {
    const { region, cropType } = req.query;

    let alerts = [];

    if (adminDb) {
      try {
        let query = adminDb.collection('alerts');
        
        // If exact cropType is specified in Firestore query
        if (cropType && typeof cropType === 'string' && cropType.trim()) {
          query = query.where('cropType', '==', cropType.trim());
        }

        const snapshot = await query.get();
        snapshot.forEach((doc) => {
          alerts.push({ id: doc.id, ...doc.data() });
        });

        // If Firestore had no alerts seeded yet, fall back to demo alerts
        if (alerts.length === 0) {
          alerts = [...DEMO_ALERTS];
        }
      } catch (dbErr) {
        console.warn('Firestore alerts query fallback:', dbErr.message);
        alerts = Array.from(fallbackAlerts.values());
      }
    } else {
      // In-memory fallback
      alerts = Array.from(fallbackAlerts.values());
    }

    // In-memory filter for flexible matching (region & cropType)
    if (region && typeof region === 'string' && region.trim()) {
      const reg = region.trim().toLowerCase();
      alerts = alerts.filter(a => (a.region || '').toLowerCase().includes(reg));
    }

    if (cropType && typeof cropType === 'string' && cropType.trim()) {
      const crop = cropType.trim().toLowerCase();
      alerts = alerts.filter(a => (a.cropType || '').toLowerCase().includes(crop));
    }

    return res.status(200).json(alerts);
  } catch (error) {
    console.error('Alerts route error:', error);
    return res.status(500).json({ error: 'Internal server error while fetching alerts' });
  }
});

module.exports = router;
