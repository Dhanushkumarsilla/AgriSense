/**
 * Farm Advisory Service for AgriSense Frontend
 * Communicates with backend /api/advisory endpoint.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Requests tailored agronomic advice and irrigation status.
 * 
 * @param {object} params
 * @param {string} params.disease
 * @param {string} params.severity
 * @param {object} params.weather
 * @param {string} params.soilType
 * @param {string} params.cropType
 * @returns {Promise<{ advice: string[], irrigation: object }>}
 */
export async function fetchAdvisory({ disease, severity, weather, soilType = 'loamy', cropType = 'Rice' }) {
  const endpoint = `${API_BASE}/api/advisory`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        disease,
        severity,
        weather,
        soilType,
        cropType
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `Advisory request failed (HTTP ${response.status})`);
    }

    return data;
  } catch (err) {
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      throw new Error('Unable to connect to advisory service. Backend may be offline.');
    }
    throw err;
  }
}
