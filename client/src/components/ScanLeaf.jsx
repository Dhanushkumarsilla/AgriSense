import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { auth } from '../firebase';
import { diagnoseCropLeaf } from '../services/diagnosisService';
import { getFarms, getCrops, createDiagnosisRecord } from '../services/firestoreService';
import DiagnosisResult from './DiagnosisResult';

const DEFAULT_CROPS = [
  { id: 'crop_rice', name: '🌾 Rice (Paddy)' },
  { id: 'crop_wheat', name: '🌾 Wheat' },
  { id: 'crop_tomato', name: '🍅 Tomato' },
  { id: 'crop_cotton', name: '🌱 Cotton' },
  { id: 'crop_maize', name: '🌽 Maize (Corn)' },
  { id: 'crop_potato', name: '🥔 Potato' },
  { id: 'crop_chilli', name: '🌶️ Chilli / Pepper' },
  { id: 'crop_general', name: '🍃 General / Other Leaf' }
];

export default function ScanLeaf({ onBackToDashboard }) {
  const { t } = useTranslation();
  const [cropsList, setCropsList] = useState(DEFAULT_CROPS);
  const [selectedCropId, setSelectedCropId] = useState('crop_rice');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);
  const [diagnosisResult, setDiagnosisResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [coords, setCoords] = useState({ lat: 17.385, lon: 78.4867 });

  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const loadingStages = [
    t('scan.stages.reading'),
    t('scan.stages.comparing'),
    t('scan.stages.preparing')
  ];

  // Load custom crops from Firestore if authenticated farmer has created any
  useEffect(() => {
    async function loadFarmerCrops() {
      if (!auth?.currentUser) return;
      try {
        const farms = await getFarms(auth.currentUser.uid);
        if (farms && farms.length > 0) {
          const allCrops = [];
          for (const farm of farms) {
            const crops = await getCrops(farm.id);
            if (crops && crops.length > 0) {
              crops.forEach((c) => {
                allCrops.push({
                  id: c.id,
                  name: `🌾 ${c.cropType} (${farm.name})`
                });
              });
            }
          }
          if (allCrops.length > 0) {
            setCropsList([...allCrops, ...DEFAULT_CROPS]);
            setSelectedCropId(allCrops[0].id);
          }
        }
      } catch {
        // keep default crops
      }
    }
    loadFarmerCrops();
  }, []);

  // Attempt to acquire geolocation for local weather context
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({
            lat: pos.coords.latitude,
            lon: pos.coords.longitude
          });
        },
        () => {
          // Keep default coordinates
        },
        { timeout: 3000 }
      );
    }
  }, []);

  // Staged loading progress update
  useEffect(() => {
    if (!analyzing) return;
    const interval = setInterval(() => {
      setLoadingStage((prev) => {
        if (prev < loadingStages.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 450);
    return () => clearInterval(interval);
  }, [analyzing, loadingStages.length]);

  const handleFileChange = (e) => {
    setErrorMessage('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please select a valid image file (JPEG, PNG, WebP).');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('Image file is too large (Maximum size is 10MB).');
      return;
    }

    setImageFile(file);
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
  };

  const handleRetake = () => {
    setImageFile(null);
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImagePreview(null);
    setErrorMessage('');
  };

  const currentCropObj = cropsList.find((c) => c.id === selectedCropId) || DEFAULT_CROPS[0];

  const handleAnalyze = async () => {
    if (!imageFile) {
      setErrorMessage('Please select or capture a leaf photo first.');
      return;
    }

    setErrorMessage('');
    setLoadingStage(0);
    setAnalyzing(true);

    try {
      const result = await diagnoseCropLeaf(imageFile, selectedCropId, {
        lat: coords.lat,
        lon: coords.lon,
        cropName: currentCropObj?.name || 'Crop',
        soilType: 'loamy'
      });

      // Persist to Firestore if authenticated
      if (auth?.currentUser) {
        try {
          await createDiagnosisRecord({
            ...result,
            cropId: selectedCropId
          });
        } catch (saveErr) {
          console.warn('Note: Could not save diagnosis in Firestore:', saveErr.message);
        }
      }

      setDiagnosisResult(result);
    } catch (err) {
      setErrorMessage(err.message || 'Unable to diagnose leaf. Please try again with a clearer photo.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleScanAgain = () => {
    handleRetake();
    setDiagnosisResult(null);
  };

  if (diagnosisResult) {
    return (
      <DiagnosisResult
        result={diagnosisResult}
        imagePreview={imagePreview}
        cropName={currentCropObj?.name}
        onScanAgain={handleScanAgain}
        onBackToDashboard={onBackToDashboard}
      />
    );
  }

  return (
    <div className="scan-leaf-card">
      <div className="scan-header">
        <button
          type="button"
          className="btn-back-link"
          onClick={onBackToDashboard}
          aria-label={t('common.back')}
        >
          ← {t('common.back')}
        </button>
        <div className="scan-title-group">
          <h2>{t('scan.title')}</h2>
          <p className="scan-subtitle">{t('scan.subtitle')}</p>
        </div>
      </div>

      {errorMessage && (
        <div className="alert alert-error" role="alert">
          <span>⚠️ {errorMessage}</span>
        </div>
      )}

      {/* 1. Crop Selection */}
      <div className="form-group scan-crop-select">
        <label htmlFor="crop-type-select">{t('scan.selectCropLabel')}</label>
        <select
          id="crop-type-select"
          value={selectedCropId}
          onChange={(e) => setSelectedCropId(e.target.value)}
          disabled={analyzing}
        >
          {cropsList.map((crop) => (
            <option key={crop.id} value={crop.id}>
              {crop.name}
            </option>
          ))}
        </select>
      </div>

      {/* 2. Image Capture / Upload Area */}
      {!imagePreview ? (
        <div className="image-capture-area">
          <label className="section-label">{t('scan.captureLabel')}</label>

          {/* Leaf Framing Guide Overlay */}
          <div className="framing-guide-card">
            <div className="guide-viewfinder">
              <div className="corner-top-left"></div>
              <div className="corner-top-right"></div>
              <div className="corner-bottom-left"></div>
              <div className="corner-bottom-right"></div>
              <div className="guide-icon">🍃</div>
              <span className="guide-text">{t('scan.framingGuide')}</span>
            </div>

            <div className="framing-tips">
              <span>{t('scan.tipLighting')}</span>
              <span>{t('scan.tipFocus')}</span>
              <span>{t('scan.tipAngle')}</span>
            </div>
          </div>

          {/* Hidden inputs for camera capture & gallery */}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            ref={cameraInputRef}
            onChange={handleFileChange}
            style={{ display: 'none' }}
            id="camera-input"
          />
          <input
            type="file"
            accept="image/*"
            ref={galleryInputRef}
            onChange={handleFileChange}
            style={{ display: 'none' }}
            id="gallery-input"
          />

          <div className="capture-buttons-row">
            <button
              type="button"
              className="btn-capture"
              onClick={() => cameraInputRef.current?.click()}
              id="btn-take-photo"
            >
              <span className="btn-icon">📷</span> {t('scan.takePhotoButton')}
            </button>
            <button
              type="button"
              className="btn-upload"
              onClick={() => galleryInputRef.current?.click()}
              id="btn-upload-photo"
            >
              <span className="btn-icon">🖼️</span> {t('scan.uploadButton')}
            </button>
          </div>
        </div>
      ) : (
        /* 3. Image Preview & Analysis */
        <div className="image-preview-area">
          <div className="preview-container">
            <img src={imagePreview} alt="Selected leaf preview" className="preview-img" />
            {analyzing && (
              <div className="scanning-overlay">
                <div className="scan-beam"></div>
              </div>
            )}
          </div>

          {analyzing ? (
            <div className="staged-loading-container" role="status">
              <div className="spinner"></div>
              <div className="staged-message-box">
                <p className="loading-stage-text">{loadingStages[loadingStage]}</p>
                <div className="stage-dots">
                  {loadingStages.map((_, idx) => (
                    <span
                      key={idx}
                      className={`stage-dot ${idx <= loadingStage ? 'active' : ''}`}
                    ></span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="preview-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={handleRetake}
                id="btn-retake"
              >
                {t('scan.retakeButton')}
              </button>
              <button
                type="button"
                className="btn-cta btn-grow"
                onClick={handleAnalyze}
                id="btn-analyze"
              >
                {t('scan.analyzeButton')}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
