import sys
import torch
from transformers import pipeline

candidates = [
    "DigiPops/PlantVillage-Model",
    "wambugu71/crop_leaf_diseases",
    "jazzmacedo/fruits-and-vegetables-diseases-detection",
    "nateraw/plant-pathology-2020-resnet18",
    "dennisjzs/plant_disease_detection"
]

for cand in candidates:
    print(f"\n--- Testing pipeline for: {cand} ---", flush=True)
    try:
        classifier = pipeline("image-classification", model=cand)
        print(f"SUCCESS with {cand}!", flush=True)
        # Check labels
        if hasattr(classifier.model.config, 'id2label'):
            labels = classifier.model.config.id2label
            print(f"Total labels: {len(labels)}", flush=True)
            print(f"First 5 labels: {[labels[i] for i in sorted(labels.keys())[:5]]}", flush=True)
        break
    except Exception as e:
        print(f"Failed with {cand}: {e}", flush=True)
