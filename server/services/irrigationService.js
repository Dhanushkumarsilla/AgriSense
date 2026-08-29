/**
 * Irrigation Service for AgriSense
 * Provides deterministic, farmer-friendly irrigation recommendations based on
 * soil type, current weather, precipitation probability, and crop characteristics.
 */

/**
 * Generates an irrigation recommendation.
 * 
 * @param {object} params
 * @param {string} params.cropType - Name or identifier of the crop (e.g. Rice, Wheat, Tomato)
 * @param {string} params.soilType - Soil type ('sandy' | 'loamy' | 'clay' | 'black')
 * @param {object} params.weather - Weather object containing temperature, humidity, rainProbability, windSpeed
 * @returns {{ status: 'recommended' | 'delay' | 'monitor', message: string, reason: string }}
 */
function getIrrigationAdvice({ cropType = 'general', soilType = 'loamy', weather = {} }) {
  const normSoil = (soilType || 'loamy').toLowerCase().trim();
  const normCrop = (cropType || 'general').toLowerCase().trim();
  const rainProb = Number(weather.rainProbability) || 0;
  const temp = Number(weather.temperature) || 28;
  const humidity = Number(weather.humidity) || 60;
  const condition = (weather.condition || '').toLowerCase();

  // Rule 1: Imminent or Expected Rain (> 45% or condition indicates rain)
  if (rainProb >= 45 || condition.includes('rain') || condition.includes('drizzle') || condition.includes('thunderstorm')) {
    return {
      status: 'delay',
      message: 'Rain is expected in your area soon, so field irrigation can be delayed to save water and prevent waterlogging.',
      reason: `High precipitation probability (${rainProb}%) in the local weather forecast.`
    };
  }

  // Rule 2: High heat and fast-draining sandy soil
  if (normSoil === 'sandy' && temp >= 30) {
    return {
      status: 'recommended',
      message: 'Sandy soil drains quickly and high temperatures increase evaporation. Light, frequent irrigation is recommended.',
      reason: `Sandy soil with low water retention combined with high temperature (${temp}°C).`
    };
  }

  // Rule 3: Heavy water-retaining clay or black soil with high humidity
  if ((normSoil === 'clay' || normSoil === 'black') && (humidity >= 75 || temp <= 22)) {
    return {
      status: 'monitor',
      message: 'Clay/Black soils retain moisture well in cooler, humid conditions. Inspect the root zone before adding more water.',
      reason: `Heavy soil texture with high ambient humidity (${humidity}%) and low evaporation.`
    };
  }

  // Rule 4: High water demanding crop (Rice / Paddy) under dry conditions
  if ((normCrop.includes('rice') || normCrop.includes('paddy')) && rainProb < 20) {
    return {
      status: 'recommended',
      message: 'Paddy fields require standing or consistent moisture during active growth. Maintain optimal water level.',
      reason: 'Low rain probability and high crop water requirements for rice cultivation.'
    };
  }

  // Rule 5: High heat (> 34°C) with low humidity (< 40%)
  if (temp >= 34 && humidity < 40) {
    return {
      status: 'recommended',
      message: 'Hot and dry atmospheric conditions are causing high evapotranspiration. Early morning or evening irrigation is advised.',
      reason: `Elevated temperature (${temp}°C) and dry air (${humidity}% relative humidity).`
    };
  }

  // Default balanced recommendation
  return {
    status: 'monitor',
    message: 'Soil and weather conditions are moderate. Maintain your normal scheduled watering cycle based on soil moisture.',
    reason: `Stable weather (${temp}°C, ${humidity}% humidity) and balanced ${normSoil} soil moisture.`
  };
}

module.exports = {
  getIrrigationAdvice
};
