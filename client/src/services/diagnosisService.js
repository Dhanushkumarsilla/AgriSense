/**
 * Service for sending crop leaf images to backend diagnosis API.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Sends a crop leaf image file to the diagnosis endpoint.
 * 
 * @param {File|Blob} imageFile - The leaf image file or blob
 * @param {string} cropId - Crop identifier (e.g. crop_rice_01)
 * @param {object} [context={}] - Optional farm context (lat, lon, cropName, soilType)
 * @returns {Promise<{ disease: string, confidence: number, severity: string, spotRatio: number, advice: Array, irrigation: object, weather: object }>}
 */
export async function diagnoseCropLeaf(imageFile, cropId, context = {}) {
  if (!imageFile) {
    throw new Error('Please select or capture a leaf image before analyzing.');
  }

  if (!cropId) {
    throw new Error('Please select a crop type.');
  }

  const formData = new FormData();
  formData.append('image', imageFile);
  formData.append('cropId', cropId);

  if (context.lat !== undefined && context.lat !== null) {
    formData.append('lat', context.lat);
  }
  if (context.lon !== undefined && context.lon !== null) {
    formData.append('lon', context.lon);
  }
  if (context.cropName) {
    formData.append('cropName', context.cropName);
  }
  if (context.soilType) {
    formData.append('soilType', context.soilType);
  }

  // NOTE: Do NOT set Content-Type header manually; fetch handles boundary automatically
  const endpoint = `${API_BASE}/api/diagnose`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      body: formData
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `Diagnosis failed (HTTP ${response.status})`);
    }

    return data;
  } catch (err) {
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      throw new Error('Unable to connect to the AgriSense server. Please ensure the backend server is running.');
    }
    throw err;
  }
}
