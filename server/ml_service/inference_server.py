import io
import sys
import time

# Reconfigure stdout/stderr for Windows UTF-8 console output
if sys.platform.startswith('win'):
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
        sys.stderr.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass

from PIL import Image
from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import pipeline

app = Flask(__name__)
CORS(app)

print("[AgriSense AI] Initializing Transfer Learning Vision Models...", flush=True)
t_start = time.time()

try:
    vit_crops = pipeline(
        "image-classification",
        model="wambugu71/crop_leaf_diseases_vit",
        device=-1 # CPU
    )
    print("[AgriSense AI] Loaded Crop Leaf Diseases ViT Model (Rice, Wheat, Corn, Potato)", flush=True)
except Exception as e:
    print(f"[AgriSense AI] Warning loading ViT model: {e}", flush=True)
    vit_crops = None

try:
    swin_plants = pipeline(
        "image-classification",
        model="gianlab/swin-tiny-patch4-window7-224-finetuned-plantdisease",
        device=-1 # CPU
    )
    print("[AgriSense AI] Loaded Swin-Tiny Plant Disease Model (Tomato, Pepper/Chilli, Potato)", flush=True)
except Exception as e:
    print(f"[AgriSense AI] Warning loading Swin-Tiny model: {e}", flush=True)
    swin_plants = None

print(f"[AgriSense AI] Models initialized in {time.time() - t_start:.2f}s", flush=True)

# Disease Name and Severity Mapping Dictionary
DISEASE_METADATA = {
    # Rice
    "Rice___Brown_Spot": {
        "name": "Rice Brown Spot (Bipolaris oryzae)",
        "severity": "Moderate",
        "crop": "Rice"
    },
    "Rice___Leaf_Blast": {
        "name": "Rice Leaf Blast (Magnaporthe oryzae)",
        "severity": "High",
        "crop": "Rice"
    },
    "Rice___Healthy": {
        "name": "Healthy Rice Leaf",
        "severity": "Low",
        "crop": "Rice"
    },
    # Wheat
    "Wheat___Brown_Rust": {
        "name": "Wheat Brown Rust (Puccinia triticina)",
        "severity": "Moderate",
        "crop": "Wheat"
    },
    "Wheat___Yellow_Rust": {
        "name": "Wheat Yellow / Stripe Rust (Puccinia striiformis)",
        "severity": "High",
        "crop": "Wheat"
    },
    "Wheat___Healthy": {
        "name": "Healthy Wheat Leaf",
        "severity": "Low",
        "crop": "Wheat"
    },
    # Corn
    "Corn___Common_Rust": {
        "name": "Corn Common Rust (Puccinia sorghi)",
        "severity": "Moderate",
        "crop": "Corn"
    },
    "Corn___Gray_Leaf_Spot": {
        "name": "Corn Gray Leaf Spot (Cercospora zeae-maydis)",
        "severity": "Moderate",
        "crop": "Corn"
    },
    "Corn___Healthy": {
        "name": "Healthy Corn / Maize Leaf",
        "severity": "Low",
        "crop": "Corn"
    },
    # Potato
    "Potato___Early_Blight": {
        "name": "Potato Early Blight (Alternaria solani)",
        "severity": "Moderate",
        "crop": "Potato"
    },
    "Potato___Late_Blight": {
        "name": "Potato Late Blight (Phytophthora infestans)",
        "severity": "High",
        "crop": "Potato"
    },
    "Potato___Healthy": {
        "name": "Healthy Potato Leaf",
        "severity": "Low",
        "crop": "Potato"
    },
    # Tomato (from Swin-Tiny)
    "Tomato_Early_blight": {
        "name": "Tomato Early Blight (Alternaria solani)",
        "severity": "Moderate",
        "crop": "Tomato"
    },
    "Tomato_Late_blight": {
        "name": "Tomato Late Blight (Phytophthora infestans)",
        "severity": "High",
        "crop": "Tomato"
    },
    "Tomato_Bacterial_spot": {
        "name": "Tomato Bacterial Spot (Xanthomonas)",
        "severity": "High",
        "crop": "Tomato"
    },
    "Tomato_Leaf_Mold": {
        "name": "Tomato Leaf Mold (Passalora fulva)",
        "severity": "Moderate",
        "crop": "Tomato"
    },
    "Tomato_Septoria_leaf_spot": {
        "name": "Tomato Septoria Leaf Spot",
        "severity": "Moderate",
        "crop": "Tomato"
    },
    "Tomato_Spider_mites_Two_spotted_spider_mite": {
        "name": "Tomato Two-Spotted Spider Mite Damage",
        "severity": "Moderate",
        "crop": "Tomato"
    },
    "Tomato__Target_Spot": {
        "name": "Tomato Target Spot (Corynespora cassiicola)",
        "severity": "Moderate",
        "crop": "Tomato"
    },
    "Tomato__Tomato_YellowLeaf__Curl_Virus": {
        "name": "Tomato Yellow Leaf Curl Virus (TYLCV)",
        "severity": "High",
        "crop": "Tomato"
    },
    "Tomato__Tomato_mosaic_virus": {
        "name": "Tomato Mosaic Virus (ToMV)",
        "severity": "High",
        "crop": "Tomato"
    },
    "Tomato_healthy": {
        "name": "Healthy Tomato Leaf",
        "severity": "Low",
        "crop": "Tomato"
    },
    # Pepper / Chilli
    "Pepper__bell___Bacterial_spot": {
        "name": "Chilli / Pepper Bacterial Spot (Xanthomonas)",
        "severity": "High",
        "crop": "Chilli"
    },
    "Pepper__bell___healthy": {
        "name": "Healthy Chilli / Pepper Leaf",
        "severity": "Low",
        "crop": "Chilli"
    }
}

@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy",
        "service": "AgriSense AI Disease Inference Microservice",
        "models": {
            "vit_crops": vit_crops is not None,
            "swin_plants": swin_plants is not None
        },
        "supported_crops": ["Rice", "Wheat", "Corn (Maize)", "Tomato", "Potato", "Chilli / Pepper"]
    }), 200

@app.route("/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        return jsonify({"error": "No image file provided in request"}), 400

    file = request.files["image"]
    crop_id = request.form.get("cropId", "").lower()
    crop_name = request.form.get("cropName", "").lower()

    try:
        image_bytes = file.read()
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    except Exception as e:
        return jsonify({"error": f"Invalid image format: {str(e)}"}), 400

    t0 = time.time()
    predictions = []
    active_model_name = "Vision Transformer (ViT / Swin Transfer Learning)"

    # Intelligent crop routing
    is_tomato_pepper = "tomato" in crop_id or "tomato" in crop_name or "chilli" in crop_id or "pepper" in crop_id or "chilli" in crop_name

    if is_tomato_pepper and swin_plants is not None:
        raw_results = swin_plants(image)
        active_model_name = "Swin-Tiny Transformer (PlantVillage Transfer Learning)"
    elif vit_crops is not None:
        raw_results = vit_crops(image)
        active_model_name = "ViT Transformer (Crop Leaf Diseases Transfer Learning)"
    elif swin_plants is not None:
        raw_results = swin_plants(image)
        active_model_name = "Swin-Tiny Transformer (PlantVillage Transfer Learning)"
    else:
        return jsonify({"error": "No vision model is currently loaded"}), 500

    inference_time_ms = round((time.time() - t0) * 1000, 1)

    top_result = raw_results[0]
    raw_label = top_result["label"]
    raw_score = top_result["score"]

    # Check for 'Invalid' or extreme low confidence outlier rejection
    if raw_label == "Invalid" or raw_score < 0.20:
        return jsonify({
            "disease": "Uncertain / Non-Leaf Image Detected",
            "rawClass": raw_label,
            "confidence": round(raw_score * 100),
            "severity": "Low",
            "spotRatio": 0.0,
            "model": active_model_name,
            "inferenceTimeMs": inference_time_ms,
            "isOutlier": True,
            "topK": [{"label": r["label"], "confidence": round(r["score"] * 100)} for r in raw_results[:3]]
        })

    # Retrieve mapped metadata
    meta = DISEASE_METADATA.get(raw_label, {
        "name": raw_label.replace("___", " - ").replace("_", " ").title(),
        "severity": "Moderate" if "healthy" not in raw_label.lower() else "Low",
        "crop": "Leaf"
    })

    confidence_pct = min(99, max(65, round(raw_score * 100)))

    # Estimate spot/damage ratio based on severity
    if meta["severity"] == "Low":
        spot_ratio = 0.02
    elif meta["severity"] == "Moderate":
        spot_ratio = round(0.12 + (1.0 - raw_score) * 0.1, 2)
    else:
        spot_ratio = round(0.28 + (1.0 - raw_score) * 0.15, 2)

    return jsonify({
        "disease": meta["name"],
        "rawClass": raw_label,
        "confidence": confidence_pct,
        "severity": meta["severity"],
        "spotRatio": spot_ratio,
        "model": active_model_name,
        "inferenceTimeMs": inference_time_ms,
        "isOutlier": False,
        "topK": [
            {
                "label": DISEASE_METADATA.get(r["label"], {}).get("name", r["label"].replace("_", " ").title()),
                "confidence": round(r["score"] * 100)
            }
            for r in raw_results[:3]
        ]
    })

if __name__ == "__main__":
    port = 5001
    print(f"[AgriSense AI] Starting Inference Service on http://127.0.0.1:{port}", flush=True)
    app.run(host="127.0.0.1", port=port, debug=False)
