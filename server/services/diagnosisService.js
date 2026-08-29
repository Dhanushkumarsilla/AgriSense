const sharp = require('sharp');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:5001';

/**
 * Fallback pixel-level color-space segmentation heuristic.
 * Used if the ML vision service is starting or unreachable.
 */
async function fallbackHeuristic(imageBuffer) {
  let rawImage;
  try {
    rawImage = await sharp(imageBuffer)
      .resize(256, 256, { fit: 'cover' })
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
  } catch (err) {
    throw new Error(`Failed to decode image: ${err.message}`);
  }

  const { data, info } = rawImage;
  const { width, height, channels } = info;
  const totalPixels = width * height;

  let greenPixels = 0;
  let damagedPixels = 0;
  let backgroundPixels = 0;

  for (let i = 0; i < data.length; i += channels) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const isBrightBackground = r > 235 && g > 235 && b > 235;
    const isDarkBackground = r < 20 && g < 20 && b < 20;

    if (isBrightBackground || isDarkBackground) {
      backgroundPixels++;
      continue;
    }

    const isHealthyGreen = g > r && g > b && (g - r > 8 || g - b > 8);
    const isYellowBrownSpot = (r > 90 && g > 50 && b < 80 && (r >= g || (r + g) > 2.2 * b));
    const isNecroticDarkSpot = (r < 75 && g < 65 && b < 60 && !isDarkBackground);

    if (isHealthyGreen) {
      greenPixels++;
    } else if (isYellowBrownSpot || isNecroticDarkSpot) {
      damagedPixels++;
    }
  }

  const totalLeafPixels = greenPixels + damagedPixels;
  let spotRatio = 0;
  if (totalLeafPixels > 0) {
    spotRatio = Number((damagedPixels / totalLeafPixels).toFixed(2));
  } else {
    const nonBgPixels = totalPixels - backgroundPixels;
    if (nonBgPixels > 0) {
      spotRatio = Number((damagedPixels / nonBgPixels).toFixed(2));
    }
  }

  let disease;
  let severity;
  let confidence;

  if (spotRatio < 0.10) {
    disease = 'Healthy Leaf';
    severity = 'Low';
    confidence = Math.min(96, Math.max(78, Math.round(88 + (1 - spotRatio) * 8)));
  } else if (spotRatio < 0.28) {
    disease = 'Possible Leaf Damage / Early Blight';
    severity = 'Moderate';
    confidence = Math.min(92, Math.max(72, Math.round(75 + (spotRatio * 50))));
  } else {
    disease = 'Possible Fungal / Bacterial Stress';
    severity = 'High';
    confidence = Math.min(94, Math.max(80, Math.round(82 + Math.min(12, spotRatio * 15))));
  }

  return {
    disease,
    confidence,
    severity,
    spotRatio,
    model: 'Pixel Color-Space Heuristic (Fallback)',
    isFallback: true
  };
}

/**
 * Diagnoses a crop leaf image using the Vision Transformer (ViT / Swin-Tiny) AI Service.
 * Falls back to deterministic heuristic if the AI service is offline.
 * 
 * @param {Buffer} imageBuffer - Raw image buffer
 * @param {object} [cropContext={}] - Optional crop context { cropId, cropName }
 * @returns {Promise<{ disease: string, confidence: number, severity: string, spotRatio: number, model?: string }>}
 */
async function diagnoseLeaf(imageBuffer, cropContext = {}) {
  if (!imageBuffer || !Buffer.isBuffer(imageBuffer) || imageBuffer.length === 0) {
    throw new Error('Image buffer is empty or invalid.');
  }

  // Attempt real AI inference via ML microservice
  try {
    const formData = new FormData();
    const blob = new Blob([imageBuffer], { type: 'image/jpeg' });
    formData.append('image', blob, 'leaf.jpg');
    
    if (cropContext.cropId) {
      formData.append('cropId', cropContext.cropId);
    }
    if (cropContext.cropName) {
      formData.append('cropName', cropContext.cropName);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(`${ML_SERVICE_URL}/predict`, {
      method: 'POST',
      body: formData,
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      const mlData = await response.json();
      if (mlData && mlData.disease) {
        return {
          disease: mlData.disease,
          confidence: Number(mlData.confidence) || 85,
          severity: mlData.severity || 'Moderate',
          spotRatio: Number(mlData.spotRatio) || 0.1,
          model: mlData.model || 'Vision Transformer AI Model',
          topK: mlData.topK || []
        };
      }
    }
  } catch (mlErr) {
    console.info(`[AgriSense AI] ML microservice not reachable (${mlErr.message}). Utilizing resilient heuristic fallback.`);
  }

  // Fallback to local heuristic
  return await fallbackHeuristic(imageBuffer);
}

module.exports = {
  diagnoseLeaf
};
