import sys
import torch
print("Python:", sys.version, flush=True)
print("Torch version:", torch.__version__, flush=True)

from transformers import AutoImageProcessor, AutoModelForImageClassification

model_name = "linkanjarad/mobilenet_v2_1.0_224-plant-disease-identification"
print(f"Downloading/loading model: {model_name}...", flush=True)

try:
    processor = AutoImageProcessor.from_pretrained(model_name)
    print("Processor loaded successfully!", flush=True)
    model = AutoModelForImageClassification.from_pretrained(model_name)
    print("Model loaded successfully!", flush=True)
    model.eval()
    print(f"Number of classes: {len(model.config.id2label)}", flush=True)
    for idx, (k, v) in enumerate(model.config.id2label.items()):
        if idx < 10:
            print(f"  Class {k}: {v}", flush=True)
except Exception as e:
    print(f"Error loading {model_name}: {e}", flush=True)
