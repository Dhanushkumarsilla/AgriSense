import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getFarms, createFarm, getCrops, createCrop, getFarmerProfile, createFarmerProfile } from '../services/firestoreService';

export default function SettingsView({ currentUser, onBackToDashboard, onLogout }) {
  const { t, i18n } = useTranslation();
  const [profile, setProfile] = useState({
    name: currentUser?.displayName || '',
    email: currentUser?.email || '',
    preferredLanguage: i18n.language || 'en'
  });

  const [farms, setFarms] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddFarm, setShowAddFarm] = useState(false);
  const [showAddCrop, setShowAddCrop] = useState(false);

  // New Farm form state
  const [newFarmName, setNewFarmName] = useState('');
  const [newFarmSoil, setNewFarmSoil] = useState('loamy');

  // New Crop form state
  const [newCropFarmId, setNewCropFarmId] = useState('');
  const [newCropType, setNewCropType] = useState('Rice');
  const [newCropAcres, setNewCropAcres] = useState(2);

  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function loadData() {
      if (!currentUser) return;
      try {
        setLoading(true);
        // Load profile if stored
        try {
          const p = await getFarmerProfile(currentUser.uid);
          if (p) {
            setProfile((prev) => ({ ...prev, ...p }));
          }
        } catch {
          // ignore
        }

        // Load farms
        try {
          const farmList = await getFarms(currentUser.uid);
          setFarms(farmList || []);
          if (farmList && farmList.length > 0) {
            setNewCropFarmId(farmList[0].id);
          }
        } catch {
          // fallback
        }

        // Load crops
        try {
          const cropList = await getCrops(currentUser.uid);
          setCrops(cropList || []);
        } catch {
          // fallback
        }
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [currentUser]);

  const handleLanguageChange = async (lang) => {
    i18n.changeLanguage(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('agrisense_language', lang);
    }
    setProfile((prev) => ({ ...prev, preferredLanguage: lang }));

    if (currentUser) {
      try {
        await createFarmerProfile(currentUser.uid, {
          preferredLanguage: lang
        });
      } catch {
        // sync when online
      }
    }
    setStatusMessage(t('settings.savedSuccess'));
    setTimeout(() => setStatusMessage(''), 3000);
  };

  const handleCreateFarm = async (e) => {
    e.preventDefault();
    if (!newFarmName.trim()) return;

    try {
      const created = await createFarm({
        farmerId: currentUser?.uid || 'farmer_demo',
        name: newFarmName.trim(),
        soilType: newFarmSoil
      });

      setFarms((prev) => [...prev, created]);
      setNewFarmName('');
      setShowAddFarm(false);
      setStatusMessage('Farm registered successfully!');
      setTimeout(() => setStatusMessage(''), 3000);
    } catch (err) {
      setErrorMessage(err.message || 'Could not register farm.');
    }
  };

  const handleCreateCrop = async (e) => {
    e.preventDefault();
    if (!newCropType.trim()) return;

    try {
      const created = await createCrop({
        farmId: newCropFarmId || (farms[0]?.id || 'farm_default'),
        cropType: newCropType.trim(),
        farmSizeAcres: Number(newCropAcres) || 1,
        plantingDate: new Date().toISOString().split('T')[0]
      });

      setCrops((prev) => [...prev, created]);
      setShowAddCrop(false);
      setStatusMessage('Crop added successfully!');
      setTimeout(() => setStatusMessage(''), 3000);
    } catch (err) {
      setErrorMessage(err.message || 'Could not add crop.');
    }
  };

  return (
    <div className="settings-view-card">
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
          <h2>{t('settings.title')}</h2>
          <p className="view-subtitle">{t('settings.subtitle')}</p>
        </div>
      </div>

      {statusMessage && (
        <div className="alert alert-success" role="alert">
          <span>✅ {statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="alert alert-error" role="alert">
          <span>⚠️ {errorMessage}</span>
        </div>
      )}

      {/* 1. Farmer Profile Section */}
      <div className="settings-section">
        <h3>👤 {t('settings.profileSection')}</h3>
        <div className="settings-grid">
          <div className="profile-field">
            <span className="field-label">{t('settings.name')}</span>
            <strong className="field-value">{profile.name || currentUser?.email?.split('@')[0]}</strong>
          </div>
          <div className="profile-field">
            <span className="field-label">{t('settings.email')}</span>
            <span className="field-value">{currentUser?.email}</span>
          </div>
          <div className="profile-field language-field">
            <label htmlFor="settings-language-select" className="field-label">{t('settings.language')}</label>
            <select
              id="settings-language-select"
              value={i18n.language || 'en'}
              onChange={(e) => handleLanguageChange(e.target.value)}
            >
              <option value="en">English</option>
              <option value="te">తెలుగు (Telugu)</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
            </select>
          </div>
        </div>
      </div>

      {/* 2. Farms Management Section */}
      <div className="settings-section">
        <div className="section-title-row">
          <h3>🏡 {t('settings.farmsSection')}</h3>
          <button
            type="button"
            className="btn-secondary btn-small"
            onClick={() => setShowAddFarm(!showAddFarm)}
          >
            {showAddFarm ? 'Cancel' : t('settings.addFarm')}
          </button>
        </div>

        {showAddFarm && (
          <form onSubmit={handleCreateFarm} className="mini-form">
            <div className="form-group">
              <label htmlFor="farm-name-input">{t('settings.farmName')}</label>
              <input
                id="farm-name-input"
                type="text"
                placeholder="e.g. Green Valley Farm"
                value={newFarmName}
                onChange={(e) => setNewFarmName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="farm-soil-select">{t('settings.soilType')}</label>
              <select
                id="farm-soil-select"
                value={newFarmSoil}
                onChange={(e) => setNewFarmSoil(e.target.value)}
              >
                <option value="loamy">Loamy</option>
                <option value="sandy">Sandy</option>
                <option value="clay">Clay</option>
                <option value="black">Black Soil</option>
              </select>
            </div>
            <button type="submit" className="btn-primary btn-small">
              {t('common.save')} Farm
            </button>
          </form>
        )}

        {farms.length === 0 && !loading && (
          <p className="empty-subtext">No registered farms yet. Add your farm to tailor irrigation and soil advisory.</p>
        )}

        {farms.length > 0 && (
          <div className="items-chip-list">
            {farms.map((f) => (
              <div key={f.id} className="item-badge-card">
                <strong>🏡 {f.name}</strong>
                <span>Soil: {f.soilType}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Crops Management Section */}
      <div className="settings-section">
        <div className="section-title-row">
          <h3>🌾 {t('settings.cropsSection')}</h3>
          <button
            type="button"
            className="btn-secondary btn-small"
            onClick={() => setShowAddCrop(!showAddCrop)}
          >
            {showAddCrop ? 'Cancel' : t('settings.addCrop')}
          </button>
        </div>

        {showAddCrop && (
          <form onSubmit={handleCreateCrop} className="mini-form">
            <div className="form-group">
              <label htmlFor="crop-type-input">{t('settings.cropType')}</label>
              <select
                id="crop-type-input"
                value={newCropType}
                onChange={(e) => setNewCropType(e.target.value)}
              >
                <option value="Rice">Rice (Paddy)</option>
                <option value="Wheat">Wheat</option>
                <option value="Tomato">Tomato</option>
                <option value="Cotton">Cotton</option>
                <option value="Maize">Maize (Corn)</option>
                <option value="Chilli">Chilli</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="crop-acres-input">{t('settings.farmSize')}</label>
              <input
                id="crop-acres-input"
                type="number"
                min="0.5"
                step="0.5"
                value={newCropAcres}
                onChange={(e) => setNewCropAcres(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-primary btn-small">
              {t('common.save')} Crop
            </button>
          </form>
        )}

        {crops.length === 0 && !loading && (
          <p className="empty-subtext">No crop records added yet.</p>
        )}

        {crops.length > 0 && (
          <div className="items-chip-list">
            {crops.map((c) => (
              <div key={c.id} className="item-badge-card">
                <strong>🌾 {c.cropType}</strong>
                <span>{c.farmSizeAcres || 1} Acres</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="settings-actions-row">
        <button
          type="button"
          className="btn-secondary btn-block"
          onClick={onLogout}
          id="settings-logout-btn"
        >
          🚪 {t('app.nav.logout')}
        </button>
      </div>
    </div>
  );
}
