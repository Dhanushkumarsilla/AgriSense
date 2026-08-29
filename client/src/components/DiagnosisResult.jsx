import { useState } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * DiagnosisResult component displaying real AI leaf analysis results,
 * weather context, tailored farm advisory points, and irrigation guidance.
 */
export default function DiagnosisResult({ result, imagePreview, cropName, onScanAgain, onBackToDashboard }) {
  const { t } = useTranslation();
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);

  if (!result) return null;

  const { disease, confidence, severity, spotRatio, advice, irrigation, weather, model, topK } = result;

  // Determine badge style based on severity
  const getSeverityClass = (sev) => {
    switch ((sev || '').toLowerCase()) {
      case 'low':
        return 'severity-low';
      case 'moderate':
        return 'severity-moderate';
      case 'high':
        return 'severity-high';
      default:
        return 'severity-moderate';
    }
  };

  const getSeverityLabel = (sev) => {
    switch ((sev || '').toLowerCase()) {
      case 'low':
        return t('diagnosis.severity.low');
      case 'moderate':
        return t('diagnosis.severity.moderate');
      case 'high':
        return t('diagnosis.severity.high');
      default:
        return sev;
    }
  };

  // Farmer-friendly explanation
  const getExplanation = () => {
    if (disease.toLowerCase().includes('healthy')) {
      return 'The leaf displays healthy chlorophyll pigmentation and robust cellular structure with no observable pathogenetic lesions.';
    } else if (disease.includes('Rust') || disease.includes('Blast') || disease.includes('Blight') || disease.includes('Spot') || disease.includes('Virus')) {
      return `Identified characteristic foliar symptoms matching ${disease}. Targeted preventive treatment and soil moisture management are recommended.`;
    } else {
      return 'Notable discoloration or lesion clustering was detected, indicating potential fungal, bacterial, or environmental stress.';
    }
  };

  // Fallback advice if advice array is empty
  const advisoryPoints = (Array.isArray(advice) && advice.length > 0)
    ? advice
    : [
        'Maintain balanced field irrigation and scheduled scouting.',
        'Isolate heavily affected foliage if lesions spread.',
        'Consult your local Krishi Vigyan Kendra (KVK) or extension specialist.'
      ];

  const getIrrigationBadgeClass = (status = '') => {
    const s = status.toLowerCase();
    if (s === 'recommended') return 'badge-irrigation-recommended';
    if (s === 'delay') return 'badge-irrigation-delay';
    return 'badge-irrigation-monitor';
  };

  return (
    <div className="diagnosis-result-card">
      <div className="result-header">
        <span className="result-badge-icon">🌿</span>
        <div>
          <h2>{t('diagnosis.resultTitle')}</h2>
          <p className="crop-label">{t('diagnosis.cropLabel')}: <strong>{cropName || 'General Leaf'}</strong></p>
        </div>
      </div>

      {/* Image Thumbnail and Disease Summary */}
      <div className="result-summary-grid">
        {imagePreview && (
          <div className="result-image-container">
            <img src={imagePreview} alt="Scanned Leaf Preview" className="result-image" />
          </div>
        )}

        <div className="result-info-box">
          <div className="disease-title-row">
            <h3 className="disease-title">{disease}</h3>
            <span className={`severity-badge ${getSeverityClass(severity)}`}>
              {getSeverityLabel(severity)}
            </span>
          </div>

          <div className="confidence-container">
            <div className="confidence-label-row">
              <span>{t('diagnosis.confidenceScore')}</span>
              <strong>{confidence}%</strong>
            </div>
            <div className="confidence-bar-track">
              <div
                className="confidence-bar-fill"
                style={{ width: `${Math.min(100, Math.max(10, confidence))}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Weather Snapshot Banner */}
      <div className="weather-summary-chip">
        <span className="chip-icon">🌤️</span>
        {weather ? (
          <span className="chip-text">
            <strong>Local Weather:</strong> {weather.temperature}°C &bull; {weather.condition} &bull; {weather.humidity}% Humidity &bull; {weather.rainProbability}% Rain Risk
          </span>
        ) : (
          <span className="chip-text text-muted">
            Weather conditions currently unavailable. Using standard field rules.
          </span>
        )}
      </div>

      {/* Farmer-Friendly Explanation */}
      <div className="result-section explanation-section">
        <h4>{t('diagnosis.observationTitle')}</h4>
        <p>{getExplanation()}</p>
      </div>

      {/* Tailored Agricultural Advisory Points */}
      <div className="result-section actions-section">
        <h4>{t('diagnosis.advisoryTitle')}</h4>
        <ul className="action-list">
          {advisoryPoints.map((item, idx) => (
            <li key={idx}>
              <span className="bullet-icon">✓</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Irrigation Recommendation Widget */}
      {irrigation && (
        <div className="result-section irrigation-section-compact">
          <div className="irrigation-compact-header">
            <h4>{t('diagnosis.irrigationTitle')}</h4>
            <span className={`irrigation-status-pill ${getIrrigationBadgeClass(irrigation.status)}`}>
              {irrigation.status === 'recommended' ? t('irrigation.statuses.recommended') : irrigation.status === 'delay' ? t('irrigation.statuses.delay') : t('irrigation.statuses.monitor')}
            </span>
          </div>
          <p className="irrigation-compact-message">{irrigation.message}</p>
          <p className="irrigation-compact-reason"><em>Factor: {irrigation.reason}</em></p>
        </div>
      )}

      {/* Technical Details Toggle */}
      <div className="technical-details-toggle">
        <button
          type="button"
          className="btn-toggle-tech"
          onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
        >
          {showTechnicalDetails ? t('diagnosis.hideTechnical') : t('diagnosis.viewTechnical')}
        </button>

        {showTechnicalDetails && (
          <div className="technical-panel">
            <div className="tech-stat-row">
              <span>{t('diagnosis.spotRatio')}:</span>
              <strong>{((spotRatio || 0) * 100).toFixed(1)}% of leaf area</strong>
            </div>
            <div className="tech-stat-row">
              <span>{t('diagnosis.algorithm')}:</span>
              <span>{model || 'Vision Transformer AI Model (ViT / Swin Transfer Learning)'}</span>
            </div>
            <div className="tech-stat-row">
              <span>{t('diagnosis.classification')}:</span>
              <span>{disease}</span>
            </div>
            {topK && topK.length > 1 && (
              <div className="tech-topk-section" style={{ marginTop: '0.6rem', borderTop: '1px dashed #cbd5e1', paddingTop: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.3rem' }}>Top Model Predictions:</span>
                {topK.map((kItem, kIdx) => (
                  <div key={kIdx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', padding: '0.15rem 0' }}>
                    <span>{kItem.label || kItem.class}</span>
                    <strong>{kItem.confidence}%</strong>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Disclaimer */}
      <div className="result-disclaimer" role="alert">
        <span className="disclaimer-icon">⚠️</span>
        <p>
          <strong>{t('diagnosis.disclaimerTitle')}:</strong> {t('diagnosis.disclaimerText')}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="result-actions-row">
        <button
          type="button"
          className="btn-primary"
          onClick={onScanAgain}
          id="scan-again-btn"
        >
          {t('diagnosis.scanAgain')}
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={onBackToDashboard}
          id="back-dashboard-btn"
        >
          {t('diagnosis.backDashboard')}
        </button>
      </div>
    </div>
  );
}
