const express = require('express');
const router = express.Router();
const { admin, adminDb } = require('../config/firebaseAdmin');

// Fallback in-memory store for local development without live Firebase credentials
const fallbackFarmers = new Map();

/**
 * Validate email format
 */
function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * POST /api/farmers
 * Creates a new farmer profile in Firestore.
 */
router.post('/', async (req, res) => {
  try {
    const { id, name, phone, email, preferredLanguage } = req.body || {};

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({ error: 'Farmer ID (id) is required' });
    }

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Farmer name is required' });
    }

    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: 'A valid email address is required' });
    }

    const farmerId = id.trim();
    const farmerData = {
      id: farmerId,
      name: name.trim(),
      phone: typeof phone === 'string' ? phone.trim() : '',
      email: email.trim().toLowerCase(),
      preferredLanguage: (preferredLanguage && typeof preferredLanguage === 'string') ? preferredLanguage.trim() : 'en'
    };

    if (adminDb) {
      const docRef = adminDb.collection('farmers').doc(farmerId);
      const payload = {
        ...farmerData,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      };
      await docRef.set(payload, { merge: true });
    } else {
      // In-memory fallback
      fallbackFarmers.set(farmerId, {
        ...farmerData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }

    return res.status(201).json({
      id: farmerId,
      message: 'Farmer profile created successfully'
    });
  } catch (error) {
    console.error('Error creating farmer:', error);
    return res.status(500).json({ error: 'Internal server error while creating farmer profile' });
  }
});

/**
 * GET /api/farmers/:id
 * Retrieves farmer profile by ID.
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({ error: 'Farmer ID parameter is required' });
    }

    const farmerId = id.trim();

    if (adminDb) {
      const docRef = adminDb.collection('farmers').doc(farmerId);
      const docSnap = await docRef.get();

      if (!docSnap.exists) {
        return res.status(404).json({ error: 'Farmer not found' });
      }

      return res.status(200).json({
        id: docSnap.id,
        ...docSnap.data()
      });
    } else {
      // In-memory fallback
      const farmer = fallbackFarmers.get(farmerId);
      if (!farmer) {
        return res.status(404).json({ error: 'Farmer not found' });
      }
      return res.status(200).json(farmer);
    }
  } catch (error) {
    console.error('Error fetching farmer:', error);
    return res.status(500).json({ error: 'Internal server error while fetching farmer' });
  }
});

module.exports = router;
