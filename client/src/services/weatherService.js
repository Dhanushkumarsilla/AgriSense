const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Fetches current weather and forecast for given coordinates.
 * Includes localStorage caching resilience for offline fallback.
 * 
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<{ current: object, forecast: Array, location: object, source: string, isCached?: boolean }>}
 */
export async function fetchWeather(lat, lon) {
  if (lat === undefined || lat === null || isNaN(Number(lat))) {
    throw new Error('Latitude coordinate is required and must be numeric.');
  }

  if (lon === undefined || lon === null || isNaN(Number(lon))) {
    throw new Error('Longitude coordinate is required and must be numeric.');
  }

  const endpoint = `${API_BASE}/api/weather?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`;

  try {
    const response = await fetch(endpoint);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `Weather request failed (HTTP ${response.status})`);
    }

    // Cache successful weather response in localStorage
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('agrisense_cached_weather', JSON.stringify(data));
      } catch {
        // quota ignore
      }
    }

    return data;
  } catch (err) {
    // Offline resilience: check for last known cached data
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('agrisense_cached_weather');
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          return {
            ...parsed,
            isCached: true
          };
        } catch {
          // ignore parsing error
        }
      }
    }

    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      throw new Error('Weather data is currently unavailable. Please check your network connection.');
    }
    throw err;
  }
}
