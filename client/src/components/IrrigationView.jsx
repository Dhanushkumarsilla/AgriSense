import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchWeather } from '../services/weatherService';
import { fetchAdvisory } from '../services/advisoryService';
import LoadingSkeleton from './common/LoadingSkeleton';
import ErrorState from './common/ErrorState';

export default function IrrigationView({ onBackToDashboard }) {
  const { t } = useTranslation();
  const [selectedCrop, setSelectedCrop] = useState('Rice');
  const [selectedSoil, setSelectedSoil] = useState('loamy');
  const [irrigationData, setIrrigationData] = useState(null);
  const [weatherSnapshot, setWeatherSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const loadIrrigationAdvice = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');

    try {
      // 1. Fetch current weather
      const weatherRes = await fetchWeather(17.385, 78.4867);
      setWeatherSnapshot(weatherRes.current);

      // 2. Request tailored irrigation recommendation
      const advisoryRes = await fetchAdvisory({
        disease: 'Healthy Leaf',
        severity: 'Low',
        weather: weatherRes.current,
        soilType: selectedSoil,
        cropType: selectedCrop
      });

      setIrrigationData(advisoryRes.irrigation);
    } catch (err) {
      setErrorMessage(err.message || t('common.errorGeneric'));
    } finally {
      setLoading(false);
    }
  }, [selectedCrop, selectedSoil, t]);

  useEffect(() => {
    let ignore = false;
    async function startFetch() {
      try {
        const weatherRes = await fetchWeather(17.385, 78.4867);
        if (!ignore) setWeatherSnapshot(weatherRes.current);

        const advisoryRes = await fetchAdvisory({
          disease: 'Healthy Leaf',
          severity: 'Low',
          weather: weatherRes.current,
          soilType: selectedSoil,
          cropType: selectedCrop
        });
        if (!ignore) setIrrigationData(advisoryRes.irrigation);
      } catch (err) {
        if (!ignore) setErrorMessage(err.message || t('common.errorGeneric'));
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    startFetch();
    return () => {
      ignore = true;
    };
  }, [selectedCrop, selectedSoil, t]);

  const getStatusBadge = (status = '') => {
    const s = status.toLowerCase();
    if (s === 'recommended') {
      return { label: t('irrigation.statuses.recommended'), class: 'status-recommended' };
    } else if (s === 'delay') {
      return { label: t('irrigation.statuses.delay'), class: 'status-delay' };
    }
    return { label: t('irrigation.statuses.monitor'), class: 'status-monitor' };
  };

  const statusBadge = getStatusBadge(irrigationData?.status);

  return (
    <div className="irrigation-view-card">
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
          <h2>{t('irrigation.title')}</h2>
          <p className="view-subtitle">{t('irrigation.subtitle')}</p>
        </div>
      </div>

      {/* Field Condition Selectors */}
      <div className="irrigation-controls-grid">
        <div className="form-group">
          <label htmlFor="irrigation-crop">{t('irrigation.cropType')}</label>
          <select
            id="irrigation-crop"
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            disabled={loading}
          >
            <option value="Rice">🌾 Rice (Paddy)</option>
            <option value="Wheat">🌾 Wheat</option>
            <option value="Tomato">🍅 Tomato</option>
            <option value="Cotton">🌱 Cotton</option>
            <option value="Maize">🌽 Maize (Corn)</option>
            <option value="Chilli">🌶️ Chilli</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="irrigation-soil">{t('irrigation.soilTexture')}</label>
          <select
            id="irrigation-soil"
            value={selectedSoil}
            onChange={(e) => setSelectedSoil(e.target.value)}
            disabled={loading}
          >
            <option value="loamy">Loamy (Balanced)</option>
            <option value="sandy">Sandy (Fast Draining)</option>
            <option value="clay">Clay (High Retention)</option>
            <option value="black">Black Soil (Deep Retention)</option>
          </select>
        </div>
      </div>

      {loading && (
        <LoadingSkeleton text={t('irrigation.analyzing')} rows={3} />
      )}

      {errorMessage && !loading && (
        <ErrorState
          title={t('common.errorGeneric')}
          message={errorMessage}
          onRetry={loadIrrigationAdvice}
          retryLabel={t('irrigation.recalculateButton')}
        />
      )}

      {!loading && irrigationData && (
        <div className="irrigation-result-box">
          {/* Status Badge */}
          <div className={`irrigation-hero-badge ${statusBadge.class}`}>
            <span className="badge-text">{statusBadge.label}</span>
          </div>

          {/* Actionable Message */}
          <div className="irrigation-section">
            <h4>{t('irrigation.recommendationTitle')}</h4>
            <p className="irrigation-message">{irrigationData.message}</p>
          </div>

          {/* Reason */}
          <div className="irrigation-section reason-section">
            <h4>{t('irrigation.keyFactorTitle')}</h4>
            <p className="irrigation-reason">{irrigationData.reason}</p>
          </div>

          {/* Weather Snapshot Tags */}
          {weatherSnapshot && (
            <div className="context-chips-row">
              <span className="context-chip">🌡️ {weatherSnapshot.temperature}°C Temp</span>
              <span className="context-chip">💧 {weatherSnapshot.humidity}% Humidity</span>
              <span className="context-chip">🌧️ {weatherSnapshot.rainProbability}% Rain Risk</span>
            </div>
          )}

          <div className="irrigation-actions-row">
            <button
              type="button"
              className="btn-secondary btn-block"
              onClick={loadIrrigationAdvice}
            >
              {t('irrigation.recalculateButton')}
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
