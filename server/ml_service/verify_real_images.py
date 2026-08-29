import io
import requests
from PIL import Image, ImageDraw

BASE_URL = "http://localhost:5000"

print("--- Testing Real Vision Model via POST /api/diagnose ---")

def test_diagnosis(crop_name, color_bg, spot_color=None):
    img = Image.new("RGB", (224, 224), color=color_bg)
    if spot_color:
        draw = ImageDraw.Draw(img)
        draw.ellipse((50, 50, 150, 150), fill=spot_color)
        draw.ellipse((80, 80, 120, 120), fill=(100, 40, 20))

    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    buf.seek(0)

    files = {"image": ("leaf.jpg", buf, "image/jpeg")}
    data = {
        "cropId": f"crop_{crop_name.lower()}_01",
        "cropName": crop_name,
        "soilType": "loamy",
        "lat": "17.385",
        "lon": "78.4867"
    }

    res = requests.post(f"{BASE_URL}/api/diagnose", files=files, data=data)
    result = res.json()
    print(f"\n[Crop: {crop_name}]")
    print(f"  HTTP Status: {res.status_code}")
    print(f"  Disease: {result.get('disease')}")
    print(f"  Confidence: {result.get('confidence')}%")
    print(f"  Severity: {result.get('severity')}")
    print(f"  Model: {result.get('model')}")
    print(f"  Top-K: {result.get('topK')}")
    return res.status_code == 200

# 1. Tomato with necrotic lesion
s1 = test_diagnosis("Tomato", (34, 139, 34), (160, 82, 45))

# 2. Rice leaf
s2 = test_diagnosis("Rice", (46, 139, 87), (139, 69, 19))

# 3. Wheat leaf
s3 = test_diagnosis("Wheat", (50, 205, 50), (218, 165, 32))

# 4. Healthy green leaf
s4 = test_diagnosis("Corn", (0, 128, 0))

print(f"\nAll Image Diagnosis Checks Passed: {all([s1, s2, s3, s4])}")
