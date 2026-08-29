import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchDiagnosisHistory } from '../services/historyService';
import LoadingSkeleton from './common/LoadingSkeleton';
import ErrorState from './common/ErrorState';
import EmptyState from './common/EmptyState';

export default function HistoryView({ onBackToDashboard, onNavigateToScan }) {
  const { t } = useTranslation();
  const [history, setHistory] = useState([]);
  const [selectedCropFilter, setSelectedCropFilter] = useState('all');
  const [selectedSeverityFilter, setSelectedSeverityFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedReportModal, setSelectedReportModal] = useState(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const data = await fetchDiagnosisHistory('all');
      setHistory(data);
    } catch (err) {
      setErrorMessage(err.message || t('common.errorGeneric'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    let ignore = false;
    async function start() {
      try {
        const data = await fetchDiagnosisHistory('all');
        if (!ignore) setHistory(data);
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
  }, [t]);

  const getSeverityBadge = (sev = '') => {
    const s = sev.toLowerCase();
    if (s === 'high') return 'severity-high';
    if (s === 'moderate') return 'severity-moderate';
    return 'severity-low';
  };

  // Filter items in memory
  const filteredHistory = history.filter((item) => {
    if (selectedCropFilter !== 'all' && item.cropId && !item.cropId.toLowerCase().includes(selectedCropFilter.toLowerCase())) {
      return false;
    }
    if (selectedSeverityFilter !== 'all' && (item.severity || '').toLowerCase() !== selectedSeverityFilter.toLowerCase()) {
      return false;
    }
    return true;
  });

  return (
    <div className="history-view-card">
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
          <h2>{t('history.title')}</h2>
          <p className="view-subtitle">{t('history.subtitle')}</p>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="history-filters-grid">
        <div className="form-group">
          <label htmlFor="filter-history-crop">{t('history.filterCrop')}</label>
          <select
            id="filter-history-crop"
            value={selectedCropFilter}
            onChange={(e) => setSelectedCropFilter(e.target.value)}
            disabled={loading}
          >
            <option value="all">{t('history.all')}</option>
            <option value="rice">Rice (Paddy)</option>
            <option value="tomato">Tomato</option>
            <option value="cotton">Cotton</option>
            <option value="wheat">Wheat</option>
            <option value="chilli">Chilli</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="filter-history-severity">{t('history.filterSeverity')}</label>
          <select
            id="filter-history-severity"
            value={selectedSeverityFilter}
            onChange={(e) => setSelectedSeverityFilter(e.target.value)}
            disabled={loading}
          >
            <option value="all">{t('history.all')}</option>
            <option value="Low">Low</option>
            <option value="Moderate">Moderate</option>
            <option value="High">High</option>
          </select>
        </div>
      </div>

      {loading && (
        <LoadingSkeleton text={t('common.loading')} rows={4} />
      )}

      {errorMessage && !loading && (
        <ErrorState
          title={t('common.errorGeneric')}
          message={errorMessage}
          onRetry={loadHistory}
          retryLabel={t('common.retry')}
        />
      )}

      {!loading && !errorMessage && filteredHistory.length === 0 && (
        <EmptyState
          icon="📜"
          title={t('history.noHistoryTitle')}
          message={t('history.noHistoryMessage')}
          actionText={t('history.scanFirstLeaf')}
          onAction={onNavigateToScan}
        />
      )}

      {!loading && !errorMessage && filteredHistory.length > 0 && (
        <div className="history-content-container">
          {/* Desktop Table View */}
          <div className="history-table-wrapper">
            <table className="history-table">
              <thead>
                <tr>
                  <th>{t('history.table.date')}</th>
                  <th>{t('history.table.crop')}</th>
                  <th>{t('history.table.disease')}</th>
                  <th>{t('history.table.severity')}</th>
                  <th>{t('history.table.confidence')}</th>
                  <th>{t('history.table.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map((row) => (
                  <tr key={row.id}>
                    <td>{new Date(row.createdAt).toLocaleDateString()}</td>
                    <td><span className="crop-pill">🌾 {row.cropId}</span></td>
                    <td className="disease-cell"><strong>{row.disease}</strong></td>
                    <td>
                      <span className={`severity-badge ${getSeverityBadge(row.severity)}`}>
                        {row.severity}
                      </span>
                    </td>
                    <td>{row.confidence}%</td>
                    <td>
                      <button
                        type="button"
                        className="btn-table-action"
                        onClick={() => setSelectedReportModal(row)}
                      >
                        {t('history.table.view')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards / Timeline View */}
          <div className="history-mobile-list">
            {filteredHistory.map((item) => (
              <div
                key={item.id}
                className="history-mobile-card"
                onClick={() => setSelectedReportModal(item)}
              >
                <div className="history-card-header">
                  <span className="history-disease-title">{item.disease}</span>
                  <span className={`severity-badge ${getSeverityBadge(item.severity)}`}>
                    {item.severity}
                  </span>
                </div>
                <div className="history-card-sub">
                  <span>🌾 {item.cropId}</span>
                  <span>📅 {new Date(item.createdAt).toLocaleDateString()}</span>
                  <span>🎯 {item.confidence}% Match</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Diagnosis Report Detail Modal */}
      {selectedReportModal && (
        <div className="modal-overlay" onClick={() => setSelectedReportModal(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedReportModal.disease}</h3>
              <button
                type="button"
                className="btn-modal-close"
                onClick={() => setSelectedReportModal(null)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div className="modal-badges-row">
                <span className={`severity-badge ${getSeverityBadge(selectedReportModal.severity)}`}>
                  {selectedReportModal.severity} Severity
                </span>
                <span className="modal-chip">🎯 {selectedReportModal.confidence}% Confidence</span>
                <span className="modal-chip">🌾 {selectedReportModal.cropId}</span>
              </div>

              {selectedReportModal.weatherSnapshot && (
                <div className="modal-section weather-snapshot-section">
                  <h4>🌤️ Weather at Scan Time</h4>
                  <p>
                    {selectedReportModal.weatherSnapshot.temperature}°C &bull; {selectedReportModal.weatherSnapshot.condition} &bull; {selectedReportModal.weatherSnapshot.humidity}% Humidity
                  </p>
                </div>
              )}

              {selectedReportModal.advisoryActions && selectedReportModal.advisoryActions.length > 0 && (
                <div className="modal-section">
                  <h4>🌾 Advisory Given</h4>
                  <ul className="action-list">
                    {selectedReportModal.advisoryActions.map((action, idx) => (
                      <li key={idx}>
                        <span className="bullet-icon">✓</span>
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="modal-section">
                <h4>📊 Technical Ratio</h4>
                <p>
                  Spot / Lesion Area: <strong>{((selectedReportModal.spotRatio || 0) * 100).toFixed(1)}%</strong>
                </p>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn-primary btn-block"
                onClick={() => setSelectedReportModal(null)}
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
