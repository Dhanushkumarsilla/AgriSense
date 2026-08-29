const express = require('express');
const router = express.Router();
const { generateAdvisory } = require('../services/advisoryService');
const { getIrrigationAdvice } = require('../services/irrigationService');

const ALLOWED_SOIL_TYPES = ['sandy', 'loamy', 'clay', 'black'];

/**
 * POST /api/advisory
 * Generates tailored farm advisory points and irrigation recommendations.
 */
router.post('/', async (req, res) => {
  try {
    const { disease, severity, weather, soilType, cropType } = req.body || {};

    if (!disease || typeof disease !== 'string' || !disease.trim()) {
      return res.status(400).json({ error: 'disease is required' });
    }

    if (!severity || typeof severity !== 'string' || !severity.trim()) {
      return res.status(400).json({ error: 'severity is required' });
    }

    if (!weather || typeof weather !== 'object') {
      return res.status(400).json({ error: 'weather object with temperature and humidity is required' });
    }

    if (!soilType || typeof soilType !== 'string' || !ALLOWED_SOIL_TYPES.includes(soilType.trim().toLowerCase())) {
      return res.status(400).json({
        error: 'soilType is required and must be one of: sandy, loamy, clay, black'
      });
    }

    if (!cropType || typeof cropType !== 'string' || !cropType.trim()) {
      return res.status(400).json({ error: 'cropType is required' });
    }

    // 1. Generate agronomic advice
    const advisoryResult = generateAdvisory({
      disease: disease.trim(),
      severity: severity.trim(),
      weather,
      soilType: soilType.trim().toLowerCase(),
      cropType: cropType.trim()
    });

    // 2. Generate irrigation recommendation
    const irrigationResult = getIrrigationAdvice({
      cropType: cropType.trim(),
      soilType: soilType.trim().toLowerCase(),
      weather
    });

    return res.status(200).json({
      advice: advisoryResult.advice,
      irrigation: irrigationResult
    });
  } catch (error) {
    console.error('Advisory route error:', error);
    return res.status(500).json({
      error: 'Internal server error while generating advisory'
    });
  }
});

module.exports = router;
