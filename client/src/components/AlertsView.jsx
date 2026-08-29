import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchAlerts } from '../services/alertsService';
import LoadingSkeleton from './common/LoadingSkeleton';
import ErrorState from './common/ErrorState';
import EmptyState from './common/EmptyState';

export default function AlertsView({ onBackToDashboard }) {
  const { t } = useTranslation();
  const [alerts, setAlerts] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [selectedCrop, setSelectedCrop] = useState('all');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedAlertModal, setSelectedAlertModal] = useState(null);

  const loadAlerts = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const data = await fetchAlerts({
        region: selectedRegion,
        cropType: selectedCrop
      });
      setAlerts(data);
    } catch (err) {
      setErrorMessage(err.message || t('common.errorGeneric'));
    } finally {
      setLoading(false);
    }
  }, [selectedRegion, selectedCrop, t]);

  useEffect(() => {
    let ignore = false;
    async function start() {
      try {
        const data = await fetchAlerts({
          region: selectedRegion,
          cropType: selectedCrop
        });
        if (!ignore) setAlerts(data);
      } catch (err) {
        if (!ignore) setErrorMessage(err.message || t('common.errorGeneric'));
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    start();
    return () => {
      ignore = true;
    };
  }, [selectedRegion, selectedCrop, t]);

  const getSeverityBadge = (sev = '') => {
    const s = sev.toLowerCase();
    if (s === 'high') return 'severity-high';
    if (s === 'moderate') return 'severity-moderate';
    return 'severity-low';
  };

  return (
    <div className="alerts-view-card">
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
          <h2>{t('alerts.title')}</h2>
          <p className="view-subtitle">{t('alerts.subtitle')}</p>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="alerts-filters-grid">
        <div className="form-group">
          <label htmlFor="filter-region">{t('alerts.filterRegion')}</label>
          <select
            id="filter-region"
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            disabled={loading}
          >
            <option value="all">{t('alerts.allRegions')}</option>
            <option value="Telangana">Telangana</option>
            <option value="Andhra Pradesh">Andhra Pradesh</option>
            <option value="Karnataka">Karnataka</option>
            <option value="Maharashtra">Maharashtra</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="filter-crop">{t('alerts.filterCrop')}</label>
          <select
            id="filter-crop"
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            disabled={loading}
          >
            <option value="all">{t('alerts.allCrops')}</option>
            <option value="Rice">Rice (Paddy)</option>
            <option value="Tomato">Tomato</option>
            <option value="Cotton">Cotton</option>
            <option value="Wheat">Wheat</option>
            <option value="Chilli">Chilli</option>
          </select>
        </div>
      </div>

      {loading && (
        <LoadingSkeleton text={t('common.loading')} rows={3} />
      )}

      {errorMessage && !loading && (
        <ErrorState
          title={t('common.errorGeneric')}
          message={errorMessage}
          onRetry={loadAlerts}
          retryLabel={t('common.retry')}
        />
      )}

      {!loading && !errorMessage && alerts.length === 0 && (
        <EmptyState
          icon="🛡️"
          title={t('alerts.noAlertsTitle')}
          message={t('alerts.noAlertsMessage')}
        />
      )}

      {!loading && !errorMessage && alerts.length > 0 && (
        <div className="alerts-list">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className="alert-item-card"
              onClick={() => setSelectedAlertModal(alert)}
            >
              <div className="alert-item-header">
                <div className="alert-item-title-group">
                  <span className="alert-disease-name">{alert.disease}</span>
                  <span className={`severity-badge ${getSeverityBadge(alert.severity)}`}>
                    {alert.severity}
                  </span>
                </div>
                <span className="alert-date">
                  {alert.createdAt ? new Date(alert.createdAt).toLocaleDateString() : 'Recent'}
                </span>
              </div>

              <div className="alert-meta-tags">
                <span className="meta-tag">🌾 {alert.cropType}</span>
                <span className="meta-tag">📍 {alert.region}</span>
              </div>

              <p className="alert-description-preview">{alert.description}</p>
              <button type="button" className="btn-link-details">
                {t('alerts.viewDetails')} →
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Alert Detail Modal Dialog */}
      {selectedAlertModal && (
        <div className="modal-overlay" onClick={() => setSelectedAlertModal(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedAlertModal.disease}</h3>
              <button
                type="button"
                className="btn-modal-close"
                onClick={() => setSelectedAlertModal(null)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div className="modal-badges-row">
                <span className={`severity-badge ${getSeverityBadge(selectedAlertModal.severity)}`}>
                  {selectedAlertModal.severity} {t('diagnosis.severity.moderate').split(' ')[1] || 'Severity'}
                </span>
                <span className="modal-chip">🌾 {selectedAlertModal.cropType}</span>
                <span className="modal-chip">📍 {selectedAlertModal.region}</span>
              </div>

              <div className="modal-section">
                <h4>📋 Advisory & Description</h4>
                <p>{selectedAlertModal.description}</p>
              </div>

              <div className="modal-section">
                <h4>💡 Recommended Action</h4>
                <p>
                  Conduct targeted field inspection. If symptoms or pest threshold exceeds 5–10% of crop stand, consult with local extension officer.
                </p>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn-primary btn-block"
                onClick={() => setSelectedAlertModal(null)}
              >
                {t('alerts.close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
