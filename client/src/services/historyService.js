import { auth } from '../firebase';
import { getDiagnosesForCrop } from './firestoreService';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Fetches diagnosis history with Cloud Firestore integration and offline caching resilience.
 * 
 * @param {string} [cropId='all']
 * @returns {Promise<Array>}
 */
export async function fetchDiagnosisHistory(cropId = 'all') {
  // If user is authenticated and cropId is specified, attempt direct Firestore query
  if (auth?.currentUser && cropId && cropId !== 'all') {
    try {
      const firestoreHistory = await getDiagnosesForCrop(cropId);
      if (firestoreHistory && firestoreHistory.length > 0) {
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem('agrisense_cached_history', JSON.stringify(firestoreHistory));
          } catch {
            // ignore
          }
        }
        return firestoreHistory;
      }
    } catch {
      // fallback to backend endpoint
    }
  }

  const endpoint = `${API_BASE}/api/history/${encodeURIComponent(cropId)}`;

  try {
    const response = await fetch(endpoint);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `History request failed (HTTP ${response.status})`);
    }

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('agrisense_cached_history', JSON.stringify(data));
      } catch {
        // quota ignore
      }
    }

    return data;
  } catch (err) {
    if (typeof window !== 'undefined') {
      const cached = localStorage.getItem('agrisense_cached_history');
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
      throw new Error('Unable to connect to the diagnosis history service.');
    }
    throw err;
  }
}
