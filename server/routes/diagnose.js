const express = require('express');
const router = express.Router();
const multer = require('multer');
const crypto = require('crypto');
const { admin, adminDb } = require('../config/firebaseAdmin');
const { diagnoseLeaf } = require('../services/diagnosisService');
const { getWeather } = require('../services/weatherService');
const { generateAdvisory } = require('../services/advisoryService');
const { getIrrigationAdvice } = require('../services/irrigationService');

const { fallbackDiagnoses } = require('../services/diagnosisStore');

// Configure multer for in-memory image uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB max
  },
  fileFilter: (req, file, cb) => {
    if (!file || !file.mimetype || !file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files (JPEG, PNG, WebP, etc.) are allowed'));
    }
    cb(null, true);
  }
});

// Middleware to handle multer file upload and parse errors gracefully
function handleUpload(req, res, next) {
  const uploadSingle = upload.single('image');
  uploadSingle(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'File size exceeds 10MB limit' });
      }
      return res.status(400).json({ error: `Upload error: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ error: err.message || 'Invalid file uploaded' });
    }
    next();
  });
}

/**
 * POST /api/diagnose
 * Analyzes an uploaded crop leaf image with real AI classification and persists the diagnosis.
 */
router.post('/', handleUpload, async (req, res) => {
  try {
    const { cropId, lat, lon, soilType, cropName } = req.body || {};

    if (!cropId || typeof cropId !== 'string' || !cropId.trim()) {
      return res.status(400).json({ error: 'cropId is required' });
    }

    if (!req.file || !req.file.buffer || req.file.buffer.length === 0) {
      return res.status(400).json({ error: 'Image file is required' });
    }

    const trimmedCropId = cropId.trim();

    // 1. Run real AI Vision Transformer classification
    let diagnosisResult;
    try {
      diagnosisResult = await diagnoseLeaf(req.file.buffer, {
        cropId: trimmedCropId,
        cropName: cropName || trimmedCropId
      });
    } catch (analysisErr) {
      return res.status(400).json({
        error: `Could not analyze image: ${analysisErr.message}`
      });
    }

    const { disease, confidence, severity, spotRatio, model, topK } = diagnosisResult;

    // 2. Fetch contextual weather if coordinates available
    let weatherSnapshot = null;
    const targetLat = Number(lat) || 17.385;
    const targetLon = Number(lon) || 78.4867;

    try {
      const weatherData = await getWeather(targetLat, targetLon);
      weatherSnapshot = weatherData.current;
    } catch (wErr) {
      console.warn('Weather fetch note during diagnosis:', wErr.message);
    }

    // 3. Generate contextual advisory & irrigation if weather is present
    let advisoryActions = [];
    let irrigationAdvice = null;

    if (weatherSnapshot) {
      const advisoryData = generateAdvisory({
        disease,
        severity,
        weather: weatherSnapshot,
        soilType: soilType || 'loamy',
        cropType: cropName || trimmedCropId
      });
      advisoryActions = advisoryData.advice || [];

      irrigationAdvice = getIrrigationAdvice({
        cropType: cropName || trimmedCropId,
        soilType: soilType || 'loamy',
        weather: weatherSnapshot
      });
    }

    // 4. Prepare diagnosis document data
    const diagnosisPayload = {
      cropId: trimmedCropId,
      imageUrl: null,
      disease,
      confidence,
      severity,
      spotRatio,
      model: model || 'Vision Transformer AI Model',
      weatherSnapshot,
      advisoryActions
    };

    let diagnosisId;

    // 5. Save to Firestore or in-memory fallback
    if (adminDb) {
      try {
        const docRef = await adminDb.collection('diagnoses').add({
          ...diagnosisPayload,
          createdAt: admin.firestore.FieldValue.serverTimestamp()
        });
        diagnosisId = docRef.id;
      } catch (dbErr) {
        console.warn('Firestore write failed, using local ID:', dbErr.message);
        diagnosisId = `diag_${crypto.randomUUID().slice(0, 8)}`;
      }
    } else {
      diagnosisId = `diag_${crypto.randomUUID().slice(0, 8)}`;
      fallbackDiagnoses.set(diagnosisId, {
        id: diagnosisId,
        ...diagnosisPayload,
        createdAt: new Date().toISOString()
      });
    }

    // 6. Return response matching frontend contract
    return res.status(200).json({
      disease,
      confidence,
      severity,
      spotRatio,
      model: model || 'Vision Transformer AI Model',
      topK: topK || [],
      advice: advisoryActions,
      irrigation: irrigationAdvice,
      weather: weatherSnapshot
    });
  } catch (error) {
    console.error('Diagnosis route error:', error);
    return res.status(500).json({
      error: 'Internal server error while processing diagnosis'
    });
  }
});

module.exports = router;
