/**
 * Weather Service for AgriSense
 * Fetches real current weather and short forecast from OpenWeatherMap API
 * with transparent mock fallback when API keys or network are unavailable.
 */

/**
 * Returns mock weather payload when live API is unavailable.
 */
function getMockWeather(lat = 17.385, lon = 78.4867) {
  return {
    current: {
      temperature: 28,
      humidity: 65,
      condition: 'Partly cloudy',
      windSpeed: 4, // m/s
      rainProbability: 20
    },
    forecast: [
      { day: 'Tomorrow', temp: 29, condition: 'Sunny', rainProbability: 10 },
      { day: 'Day After', temp: 27, condition: 'Scattered Clouds', rainProbability: 25 },
      { day: 'In 3 Days', temp: 30, condition: 'Light Rain', rainProbability: 55 }
    ],
    location: {
      lat: Number(lat),
      lon: Number(lon),
      name: 'Local Farm Coordinates'
    },
    source: 'mock'
  };
}

/**
 * Fetches current weather and forecast for given coordinates.
 * Reads API key strictly from server environment variables.
 * 
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<{ current: object, forecast: array, location: object, source: string }>}
 */
async function getWeather(lat, lon) {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  // Check if API key is configured and not placeholder
  if (!apiKey || apiKey.trim() === '' || apiKey === 'your_openweather_api_key') {
    return getMockWeather(lat, lon);
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000); // 6s timeout

    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&units=metric&appid=${encodeURIComponent(apiKey.trim())}`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&units=metric&appid=${encodeURIComponent(apiKey.trim())}`;

    const [weatherRes, forecastRes] = await Promise.all([
      fetch(weatherUrl, { signal: controller.signal }),
      fetch(forecastUrl, { signal: controller.signal })
    ]);

    clearTimeout(timeoutId);

    if (!weatherRes.ok) {
      console.warn(`OpenWeatherMap current weather returned HTTP ${weatherRes.status}. Utilizing graceful fallback.`);
      return getMockWeather(lat, lon);
    }

    const weatherData = await weatherRes.json();
    let forecastData = null;
    if (forecastRes.ok) {
      forecastData = await forecastRes.json();
    }

    // Parse current conditions
    const rawCondition = weatherData.weather?.[0]?.description || weatherData.weather?.[0]?.main || 'Clear';
    const condition = rawCondition.charAt(0).toUpperCase() + rawCondition.slice(1);

    let rainProbability = 0;
    if (weatherData.rain) {
      rainProbability = weatherData.rain['1h'] ? Math.min(100, Math.round(weatherData.rain['1h'] * 25)) : 60;
    } else if (forecastData?.list?.[0]?.pop !== undefined) {
      rainProbability = Math.round(forecastData.list[0].pop * 100);
    }

    const current = {
      temperature: Math.round(weatherData.main?.temp ?? 28),
      humidity: Math.round(weatherData.main?.humidity ?? 60),
      condition,
      windSpeed: Math.round(weatherData.wind?.speed ?? 3),
      rainProbability
    };

    // Parse short daily forecast (next 3 intervals)
    const forecast = [];
    if (forecastData?.list && Array.isArray(forecastData.list)) {
      const dayNames = ['Tomorrow', 'Day After', 'In 3 Days'];
      const step = 8; // 8 * 3hr = 24hr interval
      for (let i = 0; i < 3; i++) {
        const item = forecastData.list[(i + 1) * step] || forecastData.list[i * 4 + 4];
        if (item) {
          const itemCond = item.weather?.[0]?.description || item.weather?.[0]?.main || 'Clear';
          forecast.push({
            day: dayNames[i] || `Day ${i + 2}`,
            temp: Math.round(item.main?.temp ?? current.temperature),
            condition: itemCond.charAt(0).toUpperCase() + itemCond.slice(1),
            rainProbability: Math.round((item.pop || 0) * 100)
          });
        }
      }
    }

    // Fallback forecast array if empty
    if (forecast.length === 0) {
      forecast.push(
        { day: 'Tomorrow', temp: current.temperature + 1, condition: 'Sunny', rainProbability: Math.max(0, rainProbability - 10) },
        { day: 'Day After', temp: current.temperature - 1, condition: 'Partly cloudy', rainProbability: Math.min(100, rainProbability + 15) },
        { day: 'In 3 Days', temp: current.temperature, condition: 'Scattered clouds', rainProbability: Math.min(100, rainProbability + 20) }
      );
    }

    return {
      current,
      forecast,
      location: {
        lat: Number(lat),
        lon: Number(lon),
        name: weatherData.name || 'Local Farm'
      },
      source: 'live'
    };
  } catch (error) {
    console.warn('OpenWeatherMap API request failed or timed out:', error.message);
    return getMockWeather(lat, lon);
  }
}

module.exports = {
  getWeather,
  getMockWeather
};
