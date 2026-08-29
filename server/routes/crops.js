const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const { admin, adminDb } = require('../config/firebaseAdmin');

// Fallback in-memory store for local development without live Firebase credentials
const fallbackCrops = new Map();

/**
 * Validate date format (YYYY-MM-DD or standard parseable ISO date)
 */
function isValidDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return false;
  const parsed = Date.parse(dateStr);
  return !Number.isNaN(parsed);
}

/**
 * POST /api/crops
 * Creates a new crop record in Firestore.
 */
router.post('/', async (req, res) => {
  try {
    const { farmId, cropType, plantingDate, farmSizeAcres } = req.body || {};

    if (!farmId || typeof farmId !== 'string' || !farmId.trim()) {
      return res.status(400).json({ error: 'farmId is required' });
    }

    if (!cropType || typeof cropType !== 'string' || !cropType.trim()) {
      return res.status(400).json({ error: 'cropType is required' });
    }

    if (!plantingDate || !isValidDate(plantingDate)) {
      return res.status(400).json({
        error: 'plantingDate is required and must be a valid date (YYYY-MM-DD)'
      });
    }

    if (
      farmSizeAcres === undefined ||
      farmSizeAcres === null ||
      farmSizeAcres === '' ||
      Number.isNaN(Number(farmSizeAcres)) ||
      Number(farmSizeAcres) <= 0
    ) {
      return res.status(400).json({
        error: 'farmSizeAcres must be a positive number greater than 0'
      });
    }

    const cropPayload = {
      farmId: farmId.trim(),
      cropType: cropType.trim(),
      plantingDate: plantingDate.trim(),
      farmSizeAcres: Number(farmSizeAcres)
    };

    let cropId;

    if (adminDb) {
      const docRef = await adminDb.collection('crops').add({
        ...cropPayload,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
      cropId = docRef.id;
    } else {
      // In-memory fallback
      cropId = `crop_${crypto.randomUUID().slice(0, 8)}`;
      fallbackCrops.set(cropId, {
        id: cropId,
        ...cropPayload,
        createdAt: new Date().toISOString()
      });
    }

    return res.status(201).json({
      id: cropId,
      message: 'Crop created successfully'
    });
  } catch (error) {
    console.error('Error creating crop:', error);
    return res.status(500).json({ error: 'Internal server error while creating crop' });
  }
});

/**
 * GET /api/crops?farmId=
 * Retrieves crops for a specific farm.
 */
router.get('/', async (req, res) => {
  try {
    const { farmId } = req.query;

    if (!farmId || typeof farmId !== 'string' || !farmId.trim()) {
      return res.status(400).json({ error: 'farmId query parameter is required' });
    }

    const trimmedFarmId = farmId.trim();

    if (adminDb) {
      const querySnapshot = await adminDb
        .collection('crops')
        .where('farmId', '==', trimmedFarmId)
        .get();

      const crops = [];
      querySnapshot.forEach((doc) => {
        crops.push({ id: doc.id, ...doc.data() });
      });

      return res.status(200).json(crops);
    } else {
      // In-memory fallback
      const crops = [];
      for (const [id, crop] of fallbackCrops.entries()) {
        if (crop.farmId === trimmedFarmId) {
          crops.push({ id, ...crop });
        }
      }
      return res.status(200).json(crops);
    }
  } catch (error) {
    console.error('Error fetching crops:', error);
    return res.status(500).json({ error: 'Internal server error while fetching crops' });
  }
});

module.exports = router;
