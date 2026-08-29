import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { signUp, login, logout, onAuthChange } from './services/authService';
import { isFirebaseConfigured } from './firebase';
import { fetchWeather } from './services/weatherService';
import { fetchAlerts } from './services/alertsService';
import { fetchDiagnosisHistory } from './services/historyService';
import ScanLeaf from './components/ScanLeaf';
import WeatherView from './components/WeatherView';
import IrrigationView from './components/IrrigationView';
import AlertsView from './components/AlertsView';
import HistoryView from './components/HistoryView';
import SettingsView from './components/SettingsView';
import './App.css';

function App() {
  const { t, i18n } = useTranslation();
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isSignUp, setIsSignUp] = useState(false);

  // Initialize view from URL path
  const [currentView, setCurrentView] = useState(() => {
    if (typeof window === 'undefined') return 'dashboard';
    const p = window.location.pathname;
    if (p === '/scan') return 'scan';
    if (p === '/weather') return 'weather';
    if (p === '/irrigation') return 'irrigation';
    if (p === '/alerts') return 'alerts';
    if (p === '/history') return 'history';
    if (p === '/settings') return 'settings';
    return 'dashboard';
  });

  // Dashboard preview data
  const [dashWeather, setDashWeather] = useState(null);
  const [dashAlerts, setDashAlerts] = useState([]);
  const [latestDiagnosis, setLatestDiagnosis] = useState(null);
  const [isOfflineCachedData, setIsOfflineCachedData] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const p = window.location.pathname;
      if (p === '/scan') setCurrentView('scan');
      else if (p === '/weather') setCurrentView('weather');
      else if (p === '/irrigation') setCurrentView('irrigation');
      else if (p === '/alerts') setCurrentView('alerts');
      else if (p === '/history') setCurrentView('history');
      else if (p === '/settings') setCurrentView('settings');
      else setCurrentView('dashboard');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthChange((user) => {
      setCurrentUser(user);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Fetch dashboard summary when user is logged in
  useEffect(() => {
    if (currentUser) {
      fetchWeather(17.385, 78.4867)
        .then((data) => {
          setDashWeather(data);
          if (data?.isCached) setIsOfflineCachedData(true);
        })
        .catch(() => {});

      fetchAlerts()
        .then((list) => {
          setDashAlerts(list || []);
          if (list && list.some(item => item.isCached)) {
            setIsOfflineCachedData(true);
          }
        })
        .catch(() => {});

      fetchDiagnosisHistory('all')
        .then((hist) => {
          if (hist && hist.length > 0) {
            setLatestDiagnosis(hist[0]);
          }
        })
        .catch(() => {});
    }
  }, [currentUser, currentView]);

  const navigateTo = (view) => {
    setCurrentView(view);
    let path = '/';
    if (view === 'scan') path = '/scan';
    else if (view === 'weather') path = '/weather';
    else if (view === 'irrigation') path = '/irrigation';
    else if (view === 'alerts') path = '/alerts';
    else if (view === 'history') path = '/history';
    else if (view === 'settings') path = '/settings';

    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
  };

  const handleLanguageChange = (lang) => {
    i18n.changeLanguage(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('agrisense_language', lang);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!email || !password) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    if (isSignUp && !name) {
      setErrorMessage('Please enter your name.');
      return;
    }

    setSubmitting(true);
    try {
      if (isSignUp) {
        await signUp(email, password, name, i18n.language || 'en');
        setSuccessMessage(t('auth.signupSuccess'));
      } else {
        await login(email, password);
        setSuccessMessage(t('auth.loginSuccess'));
      }
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setSuccessMessage('Signed out successfully.');
      navigateTo('dashboard');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  const toggleAuthMode = () => {
    setIsSignUp((prev) => !prev);
    setErrorMessage('');
    setSuccessMessage('');
  };

  if (authLoading) {
    return (
      <div className="app-layout">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      {/* Top Navigation Header */}
      <header className="app-header">
        <div className="brand" onClick={() => navigateTo('dashboard')} style={{ cursor: 'pointer' }}>
          <span className="brand-icon">🌱</span>
          <span className="brand-title">{t('app.title')}</span>
        </div>

        <div className="header-actions">
          {/* Main App Navigation */}
          {currentUser && (
            <nav className="header-nav">
              <button
                type="button"
                className={`nav-link-btn ${currentView === 'dashboard' ? 'active' : ''}`}
                onClick={() => navigateTo('dashboard')}
              >
                {t('app.nav.dashboard')}
              </button>
              <button
                type="button"
                className={`nav-link-btn ${currentView === 'scan' ? 'active' : ''}`}
                onClick={() => navigateTo('scan')}
                id="header-scan-btn"
              >
                {t('app.nav.scan')}
              </button>
              <button
                type="button"
                className={`nav-link-btn ${currentView === 'weather' ? 'active' : ''}`}
                onClick={() => navigateTo('weather')}
                id="header-weather-btn"
              >
                {t('app.nav.weather')}
              </button>
              <button
                type="button"
                className={`nav-link-btn ${currentView === 'irrigation' ? 'active' : ''}`}
                onClick={() => navigateTo('irrigation')}
                id="header-irrigation-btn"
              >
                {t('app.nav.irrigation')}
              </button>
              <button
                type="button"
                className={`nav-link-btn ${currentView === 'alerts' ? 'active' : ''}`}
                onClick={() => navigateTo('alerts')}
                id="header-alerts-btn"
              >
                {t('app.nav.alerts')}
              </button>
              <button
                type="button"
                className={`nav-link-btn ${currentView === 'history' ? 'active' : ''}`}
                onClick={() => navigateTo('history')}
                id="header-history-btn"
              >
                {t('app.nav.history')}
              </button>
              <button
                type="button"
                className={`nav-link-btn ${currentView === 'settings' ? 'active' : ''}`}
                onClick={() => navigateTo('settings')}
                id="header-settings-btn"
              >
                {t('app.nav.settings')}
              </button>
            </nav>
          )}

          {/* 5-Language Selector Dropdown */}
          <div className="language-picker">
            <span className="lang-label" aria-hidden="true">🌐</span>
            <select
              value={i18n.language || 'en'}
              onChange={(e) => handleLanguageChange(e.target.value)}
              aria-label="Select Language"
              id="language-select"
            >
              <option value="en">English</option>
              <option value="te">తెలుగు (Telugu)</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
            </select>
          </div>

          {currentUser && (
            <button
              onClick={handleLogout}
              className="btn-secondary btn-small"
              id="header-logout-btn"
            >
              {t('app.nav.logout')}
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="main-content">
        {/* Offline cached data banner */}
        {isOfflineCachedData && (
          <div className="banner-offline" role="status">
            <span className="offline-icon">📡</span>
            <span>Showing last known data (Offline Mode)</span>
          </div>
        )}

        {!isFirebaseConfigured && (
          <div className="banner-notice" role="alert">
            <span className="notice-icon">ℹ️</span>
            <span>
              Firebase environment variables are pending configuration in <code>.env</code>. Local offline mode is currently active.
            </span>
          </div>
        )}

        {currentUser ? (
          currentView === 'scan' ? (
            /* Leaf Diagnosis Scan Screen */
            <ScanLeaf onBackToDashboard={() => navigateTo('dashboard')} />
          ) : currentView === 'weather' ? (
            /* Weather View */
            <WeatherView onBackToDashboard={() => navigateTo('dashboard')} />
          ) : currentView === 'irrigation' ? (
            /* Irrigation View */
            <IrrigationView onBackToDashboard={() => navigateTo('dashboard')} />
          ) : currentView === 'alerts' ? (
            /* Alerts View */
            <AlertsView onBackToDashboard={() => navigateTo('dashboard')} />
          ) : currentView === 'history' ? (
            /* History View */
            <HistoryView
              onBackToDashboard={() => navigateTo('dashboard')}
              onNavigateToScan={() => navigateTo('scan')}
            />
          ) : currentView === 'settings' ? (
            /* Settings View */
            <SettingsView
              currentUser={currentUser}
              onBackToDashboard={() => navigateTo('dashboard')}
              onLogout={handleLogout}
            />
          ) : (
            /* Authenticated Dashboard Landing */
            <div className="dashboard-card">
              <div className="auth-welcome-header">
                <div className="avatar-badge">
                  {currentUser.displayName ? currentUser.displayName[0].toUpperCase() : '👨‍🌾'}
                </div>
                <div>
                  <h2>{t('dashboard.welcomeGreeting')}, {currentUser.displayName || currentUser.email}!</h2>
                  <p className="user-email">{currentUser.email}</p>
                </div>
              </div>

              <div className="status-box">
                <span className="status-indicator"></span>
                <span>{t('dashboard.activeSessionNotice')}</span>
              </div>

              {/* Active Alert Banner if alerts exist */}
              {dashAlerts.length > 0 && (
                <div
                  className="dash-alert-banner"
                  onClick={() => navigateTo('alerts')}
                  role="alert"
                >
                  <span className="alert-badge-icon">⚠️</span>
                  <div className="alert-banner-text">
                    <strong>{dashAlerts[0].disease} ({dashAlerts[0].severity} Severity)</strong>
                    <p>{dashAlerts[0].description}</p>
                  </div>
                  <span className="alert-banner-arrow">→</span>
                </div>
              )}

              {/* Primary Action Hero: Scan a Leaf (Warm Marigold CTA) */}
              <div className="feature-action-card hero-scan-card">
                <div className="feature-card-content">
                  <span className="feature-icon">🌿</span>
                  <div>
                    <h3>{t('dashboard.scanCtaTitle')}</h3>
                    <p>{t('dashboard.scanCtaDescription')}</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-cta btn-block"
                  onClick={() => navigateTo('scan')}
                  id="dashboard-scan-btn"
                >
                  {t('dashboard.scanCtaButton')}
                </button>
              </div>

              {/* Compact Weather & Irrigation Cards Grid */}
              <div className="dashboard-grid">
                {/* Weather Preview Card */}
                <div className="dash-widget-card" onClick={() => navigateTo('weather')}>
                  <div className="widget-header">
                    <span className="widget-title">{t('dashboard.weatherCardTitle')}</span>
                    <span className="widget-action-arrow">→</span>
                  </div>
                  {dashWeather ? (
                    <div className="widget-body">
                      <div className="widget-temp-row">
                        <span className="widget-big-temp">{dashWeather.current?.temperature}°C</span>
                        <span className="widget-condition">{dashWeather.current?.condition}</span>
                      </div>
                      <div className="widget-sub-stats">
                        <span>💧 {dashWeather.current?.humidity}%</span>
                        <span>🌧️ {dashWeather.current?.rainProbability}%</span>
                      </div>
                    </div>
                  ) : (
                    <p className="widget-subtext">{t('weather.fetching')}</p>
                  )}
                </div>

                {/* Irrigation Preview Card */}
                <div className="dash-widget-card" onClick={() => navigateTo('irrigation')}>
                  <div className="widget-header">
                    <span className="widget-title">{t('dashboard.irrigationCardTitle')}</span>
                    <span className="widget-action-arrow">→</span>
                  </div>
                  <div className="widget-body">
                    <div className="irrigation-pill-status">
                      {dashWeather?.current?.rainProbability >= 45 ? (
                        <span className="status-pill status-pill-delay">{t('irrigation.statuses.delay')}</span>
                      ) : (
                        <span className="status-pill status-pill-monitor">{t('irrigation.statuses.monitor')}</span>
                      )}
                    </div>
                    <p className="widget-subtext">{t('dashboard.openAdvisor')}</p>
                  </div>
                </div>

                {/* Alerts Quick Widget */}
                <div className="dash-widget-card" onClick={() => navigateTo('alerts')}>
                  <div className="widget-header">
                    <span className="widget-title">{t('dashboard.alertsCardTitle')}</span>
                    <span className="widget-action-arrow">→</span>
                  </div>
                  <div className="widget-body">
                    <span className="widget-big-stat">{dashAlerts.length} {t('alerts.activeAlertsCount')}</span>
                    <p className="widget-subtext">{dashAlerts[0]?.disease || t('alerts.noAlertsTitle')}</p>
                  </div>
                </div>

                {/* Diagnosis History Quick Widget */}
                <div className="dash-widget-card" onClick={() => navigateTo('history')}>
                  <div className="widget-header">
                    <span className="widget-title">{t('dashboard.historyCardTitle')}</span>
                    <span className="widget-action-arrow">→</span>
                  </div>
                  <div className="widget-body">
                    {latestDiagnosis ? (
                      <div>
                        <strong className="widget-disease-highlight">{latestDiagnosis.disease}</strong>
                        <p className="widget-subtext">{latestDiagnosis.severity} &bull; {new Date(latestDiagnosis.createdAt).toLocaleDateString()}</p>
                      </div>
                    ) : (
                      <p className="widget-subtext">{t('history.noHistoryTitle')}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="placeholder-info">
                <h3>{t('dashboard.hubTitle')}</h3>
                <p>{t('dashboard.hubDescription')}</p>
              </div>

              <button
                onClick={handleLogout}
                className="btn-secondary btn-block"
                id="authenticated-logout-btn"
              >
                {t('auth.signOut')}
              </button>
            </div>
          )
        ) : (
          /* Authentication Screen (Login / Create Account) */
          <div className="auth-card">
            <div className="auth-header">
              <div className="logo-badge">🌱</div>
              <h1>{t('app.title')}</h1>
              <p className="subtitle">{t('app.subtitle')}</p>
            </div>

            <div className="auth-tabs">
              <button
                type="button"
                className={`tab-btn ${!isSignUp ? 'active' : ''}`}
                onClick={() => { setIsSignUp(false); setErrorMessage(''); }}
                id="tab-login"
              >
                {t('auth.signIn')}
              </button>
              <button
                type="button"
                className={`tab-btn ${isSignUp ? 'active' : ''}`}
                onClick={() => { setIsSignUp(true); setErrorMessage(''); }}
                id="tab-signup"
              >
                {t('auth.createAccount')}
              </button>
            </div>

            {errorMessage && (
              <div className="alert alert-error" role="alert">
                <span>⚠️ {errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="alert alert-success" role="alert">
                <span>✅ {successMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              {isSignUp && (
                <div className="form-group">
                  <label htmlFor="farmer-name">{t('auth.farmerName')}</label>
                  <input
                    id="farmer-name"
                    type="text"
                    placeholder={t('auth.farmerNamePlaceholder')}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required={isSignUp}
                    disabled={submitting}
                  />
                </div>
              )}

              <div className="form-group">
                <label htmlFor="farmer-email">{t('auth.email')}</label>
                <input
                  id="farmer-email"
                  type="email"
                  placeholder={t('auth.emailPlaceholder')}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={submitting}
                />
              </div>

              <div className="form-group">
                <label htmlFor="farmer-password">{t('auth.password')}</label>
                <input
                  id="farmer-password"
                  type="password"
                  placeholder={t('auth.passwordPlaceholder')}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={submitting}
                />
              </div>

              <button
                type="submit"
                className="btn-cta btn-block"
                disabled={submitting}
                id="submit-auth-btn"
              >
                {submitting ? (
                  <span className="btn-loading">
                    <span className="spinner-small"></span> {t('auth.processing')}
                  </span>
                ) : isSignUp ? (
                  t('auth.createAccountTitle')
                ) : (
                  t('auth.signInTitle')
                )}
              </button>
            </form>

            <div className="auth-footer">
              {isSignUp ? (
                <p>
                  {t('auth.alreadyHaveAccount')}{' '}
                  <button type="button" className="link-btn" onClick={toggleAuthMode}>
                    {t('auth.signIn')}
                  </button>
                </p>
              ) : (
                <p>
                  {t('auth.newToAgriSense')}{' '}
                  <button type="button" className="link-btn" onClick={toggleAuthMode}>
                    {t('auth.createAccount')}
                  </button>
                </p>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
