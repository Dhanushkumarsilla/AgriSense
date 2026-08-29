const express = require('express');
const router = express.Router();
const { getWeather } = require('../services/weatherService');

/**
 * GET /api/weather?lat=&lon=
 * Fetches current weather and short forecast for coordinates.
 */
router.get('/', async (req, res) => {
  try {
    const { lat, lon } = req.query;

    if (lat === undefined || lon === undefined || lat === '' || lon === '') {
      return res.status(400).json({
        error: 'Valid lat and lon numeric query parameters are required'
      });
    }

    const parsedLat = Number(lat);
    const parsedLon = Number(lon);

    if (Number.isNaN(parsedLat) || Number.isNaN(parsedLon)) {
      return res.status(400).json({
        error: 'lat and lon must be valid numbers'
      });
    }

    if (parsedLat < -90 || parsedLat > 90 || parsedLon < -180 || parsedLon > 180) {
      return res.status(400).json({
        error: 'Latitude must be between -90 and 90, and longitude between -180 and 180'
      });
    }

    const weatherData = await getWeather(parsedLat, parsedLon);
    return res.status(200).json(weatherData);
  } catch (error) {
    console.error('Weather route error:', error);
    return res.status(500).json({
      error: 'Internal server error while fetching weather'
    });
  }
});

module.exports = router;
