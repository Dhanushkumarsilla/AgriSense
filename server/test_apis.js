/**
 * Automated test suite for AgriSense Full Stack APIs:
 * - Health Check
 * - Farmer, Farm & Crop CRUD
 * - Leaf Disease Image Diagnosis
 * - OpenWeatherMap / Mock Weather
 * - Farm Advisory & Smart Irrigation
 * - Pest/Disease Alerts & Filtering
 * - Diagnosis History (newest first)
 */
const BASE_URL = 'http://localhost:5000';
const sharp = require('sharp');

async function runTests() {
  console.log('--- Starting AgriSense Full API Tests (Steps 1–6) ---');
  let passed = 0;
  let failed = 0;

  async function assert(testName, fn) {
    try {
      await fn();
      console.log(`✅ PASS: ${testName}`);
      passed++;
    } catch (err) {
      console.error(`❌ FAIL: ${testName} - ${err.message}`);
      failed++;
    }
  }

  // 1. Health Check
  await assert('GET /api/health should return 200 and status success', async () => {
    const res = await fetch(`${BASE_URL}/api/health`);
    const data = await res.json();
    if (res.status !== 200 || data.status !== 'success') {
      throw new Error(`Expected 200 with status 'success', got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 2. Farmer Validation - Missing ID
  await assert('POST /api/farmers should return 400 when id is missing', async () => {
    const res = await fetch(`${BASE_URL}/api/farmers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Ramesh', email: 'ramesh@example.com' })
    });
    const data = await res.json();
    if (res.status !== 400 || !data.error) {
      throw new Error(`Expected 400 with error, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 3. Farmer Validation - Invalid Email
  await assert('POST /api/farmers should return 400 when email is invalid', async () => {
    const res = await fetch(`${BASE_URL}/api/farmers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: 'f-101', name: 'Ramesh', email: 'not-an-email' })
    });
    const data = await res.json();
    if (res.status !== 400 || !data.error) {
      throw new Error(`Expected 400 with error, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 4. Farmer Creation - Success
  const testFarmerId = `farmer_test_${Date.now()}`;
  await assert('POST /api/farmers should return 201 on valid data', async () => {
    const res = await fetch(`${BASE_URL}/api/farmers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: testFarmerId,
        name: 'Ramesh Patel',
        phone: '+919876543210',
        email: 'ramesh@example.com',
        preferredLanguage: 'hi'
      })
    });
    const data = await res.json();
    if (res.status !== 201 || data.id !== testFarmerId) {
      throw new Error(`Expected 201 with id ${testFarmerId}, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 5. Farmer Retrieval - Success
  await assert('GET /api/farmers/:id should return 200 for existing farmer', async () => {
    const res = await fetch(`${BASE_URL}/api/farmers/${testFarmerId}`);
    const data = await res.json();
    if (res.status !== 200 || data.name !== 'Ramesh Patel') {
      throw new Error(`Expected 200 with name 'Ramesh Patel', got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 6. Farmer Retrieval - 404 Not Found
  await assert('GET /api/farmers/:id should return 404 for non-existent farmer', async () => {
    const res = await fetch(`${BASE_URL}/api/farmers/non_existent_farmer_id_9999`);
    const data = await res.json();
    if (res.status !== 404 || !data.error) {
      throw new Error(`Expected 404 with error, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 7. Farm Validation - Missing farmerId
  await assert('POST /api/farms should return 400 when farmerId is missing', async () => {
    const res = await fetch(`${BASE_URL}/api/farms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Green Valley Farm', soilType: 'loamy' })
    });
    const data = await res.json();
    if (res.status !== 400 || !data.error) {
      throw new Error(`Expected 400 with error, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 8. Farm Validation - Invalid soilType
  await assert('POST /api/farms should return 400 for invalid soilType', async () => {
    const res = await fetch(`${BASE_URL}/api/farms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        farmerId: testFarmerId,
        name: 'Green Valley Farm',
        soilType: 'volcanic_rock'
      })
    });
    const data = await res.json();
    if (res.status !== 400 || !data.error.includes('soilType')) {
      throw new Error(`Expected 400 with soilType error, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 9. Farm Creation - Success
  let createdFarmId = null;
  await assert('POST /api/farms should return 201 on valid data (loamy soil)', async () => {
    const res = await fetch(`${BASE_URL}/api/farms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        farmerId: testFarmerId,
        name: 'Green Valley Farm',
        locationLat: 17.385,
        locationLng: 78.4867,
        soilType: 'loamy'
      })
    });
    const data = await res.json();
    if (res.status !== 201 || !data.id) {
      throw new Error(`Expected 201 with generated id, got ${res.status}: ${JSON.stringify(data)}`);
    }
    createdFarmId = data.id;
  });

  // 10. Farm Retrieval - Query parameter validation
  await assert('GET /api/farms should return 400 when farmerId query is missing', async () => {
    const res = await fetch(`${BASE_URL}/api/farms`);
    const data = await res.json();
    if (res.status !== 400 || !data.error) {
      throw new Error(`Expected 400 with error, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 11. Farm Retrieval - Success
  await assert('GET /api/farms?farmerId=... should return 200 with list of farms', async () => {
    const res = await fetch(`${BASE_URL}/api/farms?farmerId=${testFarmerId}`);
    const data = await res.json();
    if (res.status !== 200 || !Array.isArray(data) || data.length === 0 || data[0].name !== 'Green Valley Farm') {
      throw new Error(`Expected 200 with array of farms, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 12. Crop Validation - Missing required cropType
  await assert('POST /api/crops should return 400 when cropType is missing', async () => {
    const res = await fetch(`${BASE_URL}/api/crops`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        farmId: createdFarmId,
        plantingDate: '2026-08-20',
        farmSizeAcres: 5
      })
    });
    const data = await res.json();
    if (res.status !== 400 || !data.error) {
      throw new Error(`Expected 400 with error, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 13. Crop Validation - Invalid acreage (<= 0)
  await assert('POST /api/crops should return 400 when farmSizeAcres is <= 0', async () => {
    const res = await fetch(`${BASE_URL}/api/crops`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        farmId: createdFarmId,
        cropType: 'Rice',
        plantingDate: '2026-08-20',
        farmSizeAcres: 0
      })
    });
    const data = await res.json();
    if (res.status !== 400 || !data.error.includes('farmSizeAcres')) {
      throw new Error(`Expected 400 with acreage error, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 14. Crop Creation - Success
  let createdCropId = null;
  await assert('POST /api/crops should return 201 on valid crop data', async () => {
    const res = await fetch(`${BASE_URL}/api/crops`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        farmId: createdFarmId,
        cropType: 'Rice',
        plantingDate: '2026-08-20',
        farmSizeAcres: 5
      })
    });
    const data = await res.json();
    if (res.status !== 201 || !data.id) {
      throw new Error(`Expected 201 with generated id, got ${res.status}: ${JSON.stringify(data)}`);
    }
    createdCropId = data.id;
  });

  // 15. Crop Retrieval - Query param validation
  await assert('GET /api/crops should return 400 when farmId query is missing', async () => {
    const res = await fetch(`${BASE_URL}/api/crops`);
    const data = await res.json();
    if (res.status !== 400 || !data.error) {
      throw new Error(`Expected 400 with error, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 16. Crop Retrieval - Success
  await assert('GET /api/crops?farmId=... should return 200 with list of crops', async () => {
    const res = await fetch(`${BASE_URL}/api/crops?farmId=${createdFarmId}`);
    const data = await res.json();
    if (res.status !== 200 || !Array.isArray(data) || data.length === 0 || data[0].cropType !== 'Rice') {
      throw new Error(`Expected 200 with array of crops, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 17. Diagnosis - Validation
  await assert('POST /api/diagnose should return 400 when cropId is missing', async () => {
    const formData = new FormData();
    const testBuffer = await sharp({
      create: { width: 100, height: 100, channels: 3, background: { r: 34, g: 139, b: 34 } }
    }).png().toBuffer();
    formData.append('image', new Blob([testBuffer], { type: 'image/png' }), 'leaf.png');

    const res = await fetch(`${BASE_URL}/api/diagnose`, { method: 'POST', body: formData });
    const data = await res.json();
    if (res.status !== 400 || !data.error.includes('cropId')) {
      throw new Error(`Expected 400 with cropId error, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 18. Diagnosis - AI Leaf Image Classification with Context
  await assert('POST /api/diagnose should return AI diagnosis + contextual advisory & weather', async () => {
    const greenBuffer = await sharp({
      create: { width: 120, height: 120, channels: 3, background: { r: 40, g: 160, b: 40 } }
    }).jpeg().toBuffer();

    const formData = new FormData();
    formData.append('cropId', createdCropId);
    formData.append('cropName', 'Rice');
    formData.append('soilType', 'loamy');
    formData.append('lat', '17.385');
    formData.append('lon', '78.4867');
    formData.append('image', new Blob([greenBuffer], { type: 'image/jpeg' }), 'healthy_leaf.jpg');

    const res = await fetch(`${BASE_URL}/api/diagnose`, { method: 'POST', body: formData });
    const data = await res.json();
    if (
      res.status !== 200 ||
      !data.disease ||
      typeof data.confidence !== 'number' ||
      !data.severity ||
      !Array.isArray(data.advice) ||
      !data.irrigation
    ) {
      throw new Error(`Expected enriched AI diagnosis response, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 19. Weather Validation
  await assert('GET /api/weather should return 400 when lat/lon query params are missing', async () => {
    const res = await fetch(`${BASE_URL}/api/weather`);
    const data = await res.json();
    if (res.status !== 400 || !data.error) {
      throw new Error(`Expected 400 with error, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 20. Weather Retrieval
  await assert('GET /api/weather?lat=17.385&lon=78.4867 should return 200 with structured metrics and source', async () => {
    const res = await fetch(`${BASE_URL}/api/weather?lat=17.385&lon=78.4867`);
    const data = await res.json();
    if (
      res.status !== 200 ||
      !data.current ||
      typeof data.current.temperature !== 'number' ||
      typeof data.current.humidity !== 'number' ||
      !Array.isArray(data.forecast) ||
      !['openweather', 'live', 'mock'].includes(data.source)
    ) {
      throw new Error(`Expected valid weather structure, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 21. Advisory Validation
  await assert('POST /api/advisory should return 400 when fields are missing', async () => {
    const res = await fetch(`${BASE_URL}/api/advisory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ disease: 'Healthy Leaf' })
    });
    const data = await res.json();
    if (res.status !== 400 || !data.error) {
      throw new Error(`Expected 400 with error, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 22. Advisory Success
  await assert('POST /api/advisory should return 200 with tailored advice and irrigation status', async () => {
    const res = await fetch(`${BASE_URL}/api/advisory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        disease: 'Healthy Leaf',
        severity: 'Low',
        weather: { temperature: 28, humidity: 65, rainProbability: 20, windSpeed: 4 },
        soilType: 'loamy',
        cropType: 'Rice'
      })
    });
    const data = await res.json();
    if (
      res.status !== 200 ||
      !Array.isArray(data.advice) ||
      data.advice.length === 0 ||
      !data.irrigation ||
      !['recommended', 'delay', 'monitor'].includes(data.irrigation.status)
    ) {
      throw new Error(`Expected 200 with advice & irrigation, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 23. Irrigation Rule - Rain delay
  await assert('POST /api/advisory should advise "delay" when high rain probability is expected', async () => {
    const res = await fetch(`${BASE_URL}/api/advisory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        disease: 'Healthy Leaf',
        severity: 'Low',
        weather: { temperature: 26, humidity: 85, rainProbability: 80, windSpeed: 3 },
        soilType: 'clay',
        cropType: 'Wheat'
      })
    });
    const data = await res.json();
    if (res.status !== 200 || data.irrigation.status !== 'delay') {
      throw new Error(`Expected status 'delay', got: ${JSON.stringify(data.irrigation)}`);
    }
  });

  // 24. Irrigation Rule - Sandy heat
  await assert('POST /api/advisory should advise "recommended" for sandy soil in hot weather', async () => {
    const res = await fetch(`${BASE_URL}/api/advisory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        disease: 'Healthy Leaf',
        severity: 'Low',
        weather: { temperature: 34, humidity: 35, rainProbability: 5, windSpeed: 4 },
        soilType: 'sandy',
        cropType: 'Tomato'
      })
    });
    const data = await res.json();
    if (res.status !== 200 || data.irrigation.status !== 'recommended') {
      throw new Error(`Expected status 'recommended', got: ${JSON.stringify(data.irrigation)}`);
    }
  });

  // --- Step 6 Alerts & History Tests ---

  // 25. Alerts - All active
  await assert('GET /api/alerts should return 200 with active alerts array', async () => {
    const res = await fetch(`${BASE_URL}/api/alerts`);
    const data = await res.json();
    if (res.status !== 200 || !Array.isArray(data) || data.length === 0) {
      throw new Error(`Expected array of alerts, got ${res.status}: ${JSON.stringify(data)}`);
    }
    if (!data[0].disease || !data[0].severity || !data[0].region) {
      throw new Error(`Alert schema missing required fields: ${JSON.stringify(data[0])}`);
    }
  });

  // 26. Alerts - Filter by region
  await assert('GET /api/alerts?region=Telangana should return alerts in Telangana', async () => {
    const res = await fetch(`${BASE_URL}/api/alerts?region=Telangana`);
    const data = await res.json();
    if (res.status !== 200 || !Array.isArray(data)) {
      throw new Error(`Expected array of alerts, got ${res.status}: ${JSON.stringify(data)}`);
    }
    const nonMatching = data.find(a => !a.region.toLowerCase().includes('telangana'));
    if (nonMatching) {
      throw new Error(`Found non-matching region in results: ${JSON.stringify(nonMatching)}`);
    }
  });

  // 27. Alerts - Filter by cropType
  await assert('GET /api/alerts?cropType=Rice should return alerts for Rice', async () => {
    const res = await fetch(`${BASE_URL}/api/alerts?cropType=Rice`);
    const data = await res.json();
    if (res.status !== 200 || !Array.isArray(data)) {
      throw new Error(`Expected array of alerts, got ${res.status}: ${JSON.stringify(data)}`);
    }
    const nonMatching = data.find(a => !a.cropType.toLowerCase().includes('rice'));
    if (nonMatching) {
      throw new Error(`Found non-matching crop in results: ${JSON.stringify(nonMatching)}`);
    }
  });

  // 28. Diagnosis History - by cropId
  await assert('GET /api/history/:cropId should return 200 with diagnosis history array', async () => {
    const res = await fetch(`${BASE_URL}/api/history/${createdCropId}`);
    const data = await res.json();
    if (res.status !== 200 || !Array.isArray(data)) {
      throw new Error(`Expected array of history, got ${res.status}: ${JSON.stringify(data)}`);
    }
    if (data.length > 0 && (!data[0].disease || !data[0].confidence || !data[0].createdAt)) {
      throw new Error(`History schema missing fields: ${JSON.stringify(data[0])}`);
    }
  });

  // 29. Diagnosis History - all crops
  await assert('GET /api/history/all should return 200 with all diagnosis history', async () => {
    const res = await fetch(`${BASE_URL}/api/history/all`);
    const data = await res.json();
    if (res.status !== 200 || !Array.isArray(data)) {
      throw new Error(`Expected array of history, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  console.log(`\n========================================`);
  console.log(`Tests Completed: ${passed + failed} | Passed: ${passed} | Failed: ${failed}`);
  console.log(`========================================\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Test runner fatal error:', err);
  process.exit(1);
});
