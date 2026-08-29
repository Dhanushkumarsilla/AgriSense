/**
 * Farm Advisory Service for AgriSense
 * Generates transparent, deterministic agronomic advisory points based on
 * crop type, disease condition, severity level, soil type, and live weather factors.
 */

/**
 * Generates tailored, farmer-friendly agricultural advice.
 * 
 * @param {object} params
 * @param {string} params.disease - Disease name (e.g. 'Healthy Leaf', 'Possible Leaf Damage / Early Blight')
 * @param {string} params.severity - Severity level ('Low' | 'Moderate' | 'High')
 * @param {object} params.weather - Current weather metrics (temperature, humidity, rainProbability, windSpeed)
 * @param {string} params.soilType - Farm soil type ('sandy' | 'loamy' | 'clay' | 'black')
 * @param {string} params.cropType - Crop identifier or name ('Rice', 'Tomato', 'Wheat', etc.)
 * @returns {{ advice: string[] }}
 */
function generateAdvisory({ disease = 'Healthy Leaf', severity = 'Low', weather = {}, soilType = 'loamy', cropType = 'Crop' }) {
  const advice = [];
  const normDisease = (disease || '').toLowerCase();
  const normSeverity = (severity || 'Low').toLowerCase();
  const normSoil = (soilType || 'loamy').toLowerCase();
  const normCrop = (cropType || 'Crop').trim();

  const temp = Number(weather.temperature) || 28;
  const humidity = Number(weather.humidity) || 60;
  const rainProb = Number(weather.rainProbability) || 0;
  const windSpeed = Number(weather.windSpeed) || 3;

  // 1. Disease & Severity Specific Rules
  if (normSeverity === 'high' || normDisease.includes('fungal') || normDisease.includes('bacterial')) {
    advice.push(`Inspect adjacent ${normCrop} plants immediately and isolate or remove heavily diseased foliage to limit spore dispersal.`);
    advice.push('Consult your local agricultural extension officer or Krishi Vigyan Kendra (KVK) for certified regional management protocols.');
  } else if (normSeverity === 'moderate' || normDisease.includes('damage') || normDisease.includes('blight')) {
    advice.push(`Scout your ${normCrop} field every 2–3 days to monitor whether leaf spots are spreading upward.`);
    advice.push('Avoid working in or harvesting from damp fields to prevent mechanically transmitting pathogens between plants.');
  } else {
    advice.push(`The ${normCrop} crop shows healthy foliage. Continue routine weekly scouting and balanced nutrient supply.`);
  }

  // 2. Weather & Humidity Risk Rules
  if (humidity >= 75 || rainProb >= 45) {
    advice.push(`High atmospheric moisture (${humidity}% humidity) creates conditions favorable for fungal spore germination. Ensure good canopy aeration.`);
  }

  if (rainProb >= 50) {
    advice.push('Delay any planned foliar spraying or top-dressing fertilizers; upcoming rainfall will wash treatments off the foliage.');
  }

  // 3. Wind & Spraying Caution
  if (windSpeed >= 5) {
    advice.push(`Breezy conditions (wind speed ~${windSpeed} m/s) can cause spray drift. Wait for calmer morning or evening hours for any field spraying.`);
  }

  // 4. Heat Stress Rule
  if (temp >= 35) {
    advice.push(`Peak daytime temperatures (${temp}°C) may induce plant heat stress. Avoid applying foliar nutrients during intense afternoon sunshine to prevent leaf scorch.`);
  }

  // 5. Soil Management Rule
  if (normSoil === 'clay' || normSoil === 'black') {
    advice.push(`In ${normSoil} soil, verify that field trenches allow adequate drainage to prevent water stagnation around ${normCrop} roots.`);
  } else if (normSoil === 'sandy') {
    advice.push('Consider applying organic mulch around crop beds to conserve root-zone moisture in sandy soil.');
  }

  // Fallback if very few rules triggered
  if (advice.length < 2) {
    advice.push(`Maintain regular monitoring and standard crop care practices suited for ${normCrop}.`);
  }

  return {
    advice
  };
}

module.exports = {
  generateAdvisory
};
