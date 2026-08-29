const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Fetches regional pest & disease alerts with offline caching resilience.
 * 
 * @param {object} [filters={}]
 * @param {string} [filters.region]
 * @param {string} [filters.cropType]
 * @returns {Promise<Array>}
 */
export async function fetchAlerts(filters = {}) {
  const params = new URLSearchParams();
  if (filters.region && filters.region !== 'all') {
    params.append('region', filters.region);
  }
  if (filters.cropType && filters.cropType !== 'all') {
    params.append('cropType', filters.cropType);
  }

  const queryString = params.toString();
  const endpoint = `${API_BASE}/api/alerts${queryString ? `?${queryString}` : ''}`;

  try {
    const response = await fetch(endpoint);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `Alerts request failed (HTTP ${response.status})`);
    }

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('agrisense_cached_alerts', JSON.stringify(data));
      } catch {
        // quota ignore
      }
    }

    return data;
  } catch (err) {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('agrisense_cached_alerts');
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed)) {
            return parsed.map((item) => ({ ...item, isCached: true }));
          }
        } catch {
          // ignore
        }
      }
    }

    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      throw new Error('Unable to connect to the alerts service. Please check network connection.');
    }
    throw err;
  }
}
