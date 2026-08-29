const express = require('express');
const router = express.Router();
const { adminDb } = require('../config/firebaseAdmin');
const { fallbackDiagnoses } = require('../services/diagnosisStore');

/**
 * GET /api/history/:cropId
 * Retrieves past diagnosis records for a specific crop (or all crops if cropId is 'all').
 * Returns newest diagnoses first.
 */
router.get('/:cropId', async (req, res) => {
  try {
    const { cropId } = req.params;

    if (!cropId || typeof cropId !== 'string' || !cropId.trim()) {
      return res.status(400).json({ error: 'cropId parameter is required' });
    }

    const trimmedCropId = cropId.trim();
    let history = [];

    if (adminDb) {
      try {
        let query = adminDb.collection('diagnoses');
        if (trimmedCropId !== 'all') {
          query = query.where('cropId', '==', trimmedCropId);
        }

        const snapshot = await query.get();
        snapshot.forEach((doc) => {
          const data = doc.data();
          let createdAtIso = new Date().toISOString();
          if (data.createdAt && typeof data.createdAt.toDate === 'function') {
            createdAtIso = data.createdAt.toDate().toISOString();
          } else if (typeof data.createdAt === 'string') {
            createdAtIso = data.createdAt;
          }

          history.push({
            id: doc.id,
            cropId: data.cropId,
            disease: data.disease,
            confidence: data.confidence,
            severity: data.severity,
            spotRatio: data.spotRatio,
            weatherSnapshot: data.weatherSnapshot || null,
            advisoryActions: data.advisoryActions || [],
            createdAt: createdAtIso
          });
        });
      } catch (dbErr) {
        console.warn('Firestore history query fallback:', dbErr.message);
        history = Array.from(fallbackDiagnoses.values());
      }
    } else {
      // In-memory fallback
      const allRecords = Array.from(fallbackDiagnoses.values());
      if (trimmedCropId === 'all') {
        history = allRecords;
      } else {
        history = allRecords.filter(d => d.cropId === trimmedCropId);
      }
    }

    // Sort newest first by createdAt
    history.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return res.status(200).json(history);
  } catch (error) {
    console.error('History route error:', error);
    return res.status(500).json({ error: 'Internal server error while fetching diagnosis history' });
  }
});

module.exports = router;
