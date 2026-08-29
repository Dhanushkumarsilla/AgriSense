import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchWeather } from '../services/weatherService';
import LoadingSkeleton from './common/LoadingSkeleton';
import ErrorState from './common/ErrorState';

export default function WeatherView({ onBackToDashboard }) {
  const { t } = useTranslation();
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadWeatherData = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');

    let lat = 17.385;
    let lon = 78.4867;

    // Attempt to get browser coordinates if permitted
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      try {
        const pos = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 3000 });
        });
        lat = pos.coords.latitude;
        lon = pos.coords.longitude;
      } catch {
        // Fallback to default coordinates
      }
    }

    try {
      const data = await fetchWeather(lat, lon);
      setWeatherData(data);
    } catch (err) {
      setErrorMessage(err.message || t('weather.unavailable'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    let ignore = false;
    async function startFetch() {
      let lat = 17.385;
      let lon = 78.4867;
      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        try {
          const pos = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 3000 });
          });
          lat = pos.coords.latitude;
          lon = pos.coords.longitude;
        } catch {
          // fallback
        }
      }
      try {
        const data = await fetchWeather(lat, lon);
        if (!ignore) setWeatherData(data);
      } catch (err) {
        if (!ignore) setErrorMessage(err.message || t('weather.unavailable'));
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    startFetch();
    return () => {
      ignore = true;
    };
  }, [t]);

  const getWeatherIcon = (condition = '') => {
    const c = condition.toLowerCase();
    if (c.includes('rain') || c.includes('drizzle')) return '🌧️';
    if (c.includes('thunder') || c.includes('storm')) return '⛈️';
    if (c.includes('cloud')) return '⛅';
    if (c.includes('snow')) return '❄️';
    if (c.includes('mist') || c.includes('fog')) return '🌫️';
    return '☀️';
  };

  const getFarmingImplications = (current) => {
    if (!current) return [];
    const notes = [];
    const temp = current.temperature;
    const humidity = current.humidity;
    const rain = current.rainProbability;
    const wind = current.windSpeed;

    if (rain >= 50) {
      notes.push('🌧️ Rain Expected: Delay foliar fertilizer and pesticide applications.');
      notes.push('💧 Irrigation Delay: Soil moisture will replenish naturally.');
    } else {
      notes.push('☀️ Spray Window Open: Good conditions for field maintenance.');
    }

    if (humidity >= 75) {
      notes.push('⚠️ High Humidity: Increased vulnerability to fungal spore germination.');
    }

    if (wind >= 5) {
      notes.push('💨 Breezy Conditions: Risk of chemical drift during foliar spraying.');
    } else {
      notes.push('🍃 Calm Wind: Favorable for precise ground spraying and drone scouting.');
    }

    if (temp >= 35) {
      notes.push('🌡️ High Heat: Irrigate in early mornings or evenings to minimize evaporation loss.');
    }

    return notes;
  };

  return (
    <div className="weather-view-card">
      <div className="view-header">
        <button
          type="button"
          className="btn-back-link"
          onClick={onBackToDashboard}
          aria-label={t('common.back')}
        >
          ← {t('common.back')}
        </button>
        <div className="view-title-group">
          <h2>{t('weather.title')}</h2>
          <p className="view-subtitle">{t('weather.subtitle')}</p>
        </div>
      </div>

      {loading && (
        <LoadingSkeleton text={t('weather.fetching')} rows={3} />
      )}

      {errorMessage && !loading && (
        <ErrorState
          title={t('common.errorGeneric')}
          message={errorMessage}
          onRetry={loadWeatherData}
          retryLabel={t('weather.refreshButton')}
        />
      )}

      {!loading && weatherData && (
        <div className="weather-content">
          {/* Source Indicator Badge */}
          <div className="weather-source-bar">
            <span className="source-location">
              📍 {weatherData.location?.name || 'Local Farm Coordinates'}
            </span>
            <span className={`source-badge ${weatherData.source === 'live' || weatherData.source === 'openweather' ? 'badge-live' : 'badge-mock'}`}>
              {weatherData.source === 'live' || weatherData.source === 'openweather' ? t('weather.liveSource') : t('weather.mockSource')}
            </span>
          </div>

          {/* Current Hero Widget */}
          <div className="weather-hero-widget">
            <div className="hero-main">
              <span className="hero-icon">{getWeatherIcon(weatherData.current?.condition)}</span>
              <div>
                <div className="hero-temp">{weatherData.current?.temperature}°C</div>
                <div className="hero-condition">{weatherData.current?.condition}</div>
              </div>
            </div>

            <div className="hero-metrics-grid">
              <div className="metric-chip">
                <span className="metric-label">💧 {t('weather.humidity')}</span>
                <span className="metric-value">{weatherData.current?.humidity}%</span>
              </div>
              <div className="metric-chip">
                <span className="metric-label">🌧️ {t('weather.rainRisk')}</span>
                <span className="metric-value">{weatherData.current?.rainProbability}%</span>
              </div>
              <div className="metric-chip">
                <span className="metric-label">💨 {t('weather.windSpeed')}</span>
                <span className="metric-value">{weatherData.current?.windSpeed} m/s</span>
              </div>
            </div>
          </div>

          {/* 3-Day Forecast Strip */}
          {weatherData.forecast && weatherData.forecast.length > 0 && (
            <div className="forecast-section">
              <h4>{t('weather.outlookTitle')}</h4>
              <div className="forecast-strip">
                {weatherData.forecast.map((fc, idx) => (
                  <div key={idx} className="forecast-card">
                    <span className="forecast-day">{fc.day}</span>
                    <span className="forecast-icon">{getWeatherIcon(fc.condition)}</span>
                    <span className="forecast-temp">{fc.temp}°C</span>
                    <span className="forecast-rain">💧 {fc.rainProbability}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* What this means for you */}
          <div className="implications-section">
            <h4>{t('weather.implicationsTitle')}</h4>
            <ul className="implications-list">
              {getFarmingImplications(weatherData.current).map((tip, idx) => (
                <li key={idx}>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="weather-actions-row">
            <button
              type="button"
              className="btn-secondary btn-block"
              onClick={loadWeatherData}
            >
              {t('weather.refreshButton')}
            </button>
            <button
              type="button"
              className="btn-primary btn-block"
              onClick={onBackToDashboard}
            >
              {t('diagnosis.backDashboard')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
