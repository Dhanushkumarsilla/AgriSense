import sys
from transformers import pipeline

candidates = [
    "hitmonleet/PlantVillage__MobileNetV3",
    "SanketJadhav/PlantDiseaseClassifier",
    "cropcare/plant-disease-detection"
]

for cand in candidates:
    print(f"\n--- Checking {cand} ---", flush=True)
    try:
        classifier = pipeline("image-classification", model=cand)
        print(f"SUCCESS: {cand}", flush=True)
        labels = classifier.model.config.id2label
        print(f"Total classes: {len(labels)}", flush=True)
        print(f"Classes: {list(labels.values())}", flush=True)
    except Exception as e:
        print(f"Failed: {e}", flush=True)
