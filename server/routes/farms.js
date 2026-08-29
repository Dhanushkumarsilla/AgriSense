const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { admin, adminDb } = require('../config/firebaseAdmin');

// Allowed soil types
const ALLOWED_SOIL_TYPES = ['sandy', 'loamy', 'clay', 'black'];

// Fallback in-memory store for local development without live Firebase credentials
const fallbackFarms = new Map();

/**
 * POST /api/farms
 * Creates a new farm in Firestore.
 */
router.post('/', async (req, res) => {
  try {
    const { farmerId, name, locationLat, locationLng, soilType } = req.body || {};

    if (!farmerId || typeof farmerId !== 'string' || !farmerId.trim()) {
      return res.status(400).json({ error: 'farmerId is required' });
    }

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Farm name is required' });
    }

    if (!soilType || typeof soilType !== 'string' || !ALLOWED_SOIL_TYPES.includes(soilType.trim().toLowerCase())) {
      return res.status(400).json({
        error: 'Invalid soilType. Must be one of: sandy, loamy, clay, black'
      });
    }

    let parsedLat = null;
    if (locationLat !== undefined && locationLat !== null && locationLat !== '') {
      parsedLat = Number(locationLat);
      if (Number.isNaN(parsedLat)) {
        return res.status(400).json({ error: 'locationLat must be a valid number' });
      }
    }

    let parsedLng = null;
    if (locationLng !== undefined && locationLng !== null && locationLng !== '') {
      parsedLng = Number(locationLng);
      if (Number.isNaN(parsedLng)) {
        return res.status(400).json({ error: 'locationLng must be a valid number' });
      }
    }

    const farmPayload = {
      farmerId: farmerId.trim(),
      name: name.trim(),
      locationLat: parsedLat,
      locationLng: parsedLng,
      soilType: soilType.trim().toLowerCase()
    };

    let farmId;

    if (adminDb) {
      const docRef = await adminDb.collection('farms').add({
        ...farmPayload,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
      farmId = docRef.id;
    } else {
      // In-memory fallback
      farmId = `farm_${crypto.randomUUID().slice(0, 8)}`;
      fallbackFarms.set(farmId, {
        id: farmId,
        ...farmPayload,
        createdAt: new Date().toISOString()
      });
    }

    return res.status(201).json({
      id: farmId,
      message: 'Farm created successfully'
    });
  } catch (error) {
    console.error('Error creating farm:', error);
    return res.status(500).json({ error: 'Internal server error while creating farm' });
  }
});

/**
 * GET /api/farms?farmerId=
 * Retrieves farms for a specific farmer.
 */
router.get('/', async (req, res) => {
  try {
    const { farmerId } = req.query;

    if (!farmerId || typeof farmerId !== 'string' || !farmerId.trim()) {
      return res.status(400).json({ error: 'farmerId query parameter is required' });
    }

    const trimmedFarmerId = farmerId.trim();

    if (adminDb) {
      const querySnapshot = await adminDb
        .collection('farms')
        .where('farmerId', '==', trimmedFarmerId)
        .get();

      const farms = [];
      querySnapshot.forEach((doc) => {
        farms.push({ id: doc.id, ...doc.data() });
      });

      return res.status(200).json(farms);
    } else {
      // In-memory fallback
      const farms = [];
      for (const [id, farm] of fallbackFarms.entries()) {
        if (farm.farmerId === trimmedFarmerId) {
          farms.push({ id, ...farm });
        }
      }
      return res.status(200).json(farms);
    }
  } catch (error) {
    console.error('Error fetching farms:', error);
    return res.status(500).json({ error: 'Internal server error while fetching farms' });
  }
});

module.exports = router;
