import sys
from transformers import pipeline

candidates = [
    "AishaKanwal/ModelsViT_PlantDisease",
    "shuaibahmed053/plant_disease",
    "wambugu71/crop_leaf_diseases_vit",
    "iamomtiwari/resnet50-crop-disease"
]

for cand in candidates:
    print(f"\n--- Checking {cand} ---", flush=True)
    try:
        classifier = pipeline("image-classification", model=cand)
        print(f"SUCCESS: {cand}", flush=True)
        labels = classifier.model.config.id2label
        print(f"Total classes: {len(labels)}", flush=True)
        print(f"Sample classes: {list(labels.values())[:10]}", flush=True)
    except Exception as e:
        print(f"Failed {cand}: {e}", flush=True)
