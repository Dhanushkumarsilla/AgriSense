import sys
from transformers import pipeline

models_to_test = [
    "gianlab/swin-tiny-patch4-window7-224-finetuned-plantdisease",
    "hitmonleet/PlantVillage__MobileNetV3",
    "surprisedPikachu007/plant-disease-detection",
    "SanketJadhav/PlantDiseaseClassifier"
]

for m in models_to_test:
    print(f"\n--- Testing {m} ---", flush=True)
    try:
        classifier = pipeline("image-classification", model=m)
        print(f"SUCCESS loading {m}!", flush=True)
        if hasattr(classifier.model.config, 'id2label'):
            labels = classifier.model.config.id2label
            print(f"Total classes: {len(labels)}", flush=True)
            print(f"Sample classes (first 10):", flush=True)
            for k in sorted(labels.keys())[:10]:
                print(f"  {k}: {labels[k]}", flush=True)
            break
    except Exception as e:
        print(f"Failed with {m}: {e}", flush=True)
