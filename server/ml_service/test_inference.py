import io
from PIL import Image, ImageDraw
from transformers import pipeline

print("Loading Swin-Tiny Plant Disease Classifier...", flush=True)
classifier = pipeline("image-classification", model="gianlab/swin-tiny-patch4-window7-224-finetuned-plantdisease")

# Create a test leaf image with simulated green leaf and brown spot
img = Image.new("RGB", (224, 224), color=(34, 139, 34))
draw = ImageDraw.Draw(img)
draw.ellipse((60, 60, 160, 160), fill=(160, 82, 45)) # brown spot
draw.ellipse((80, 80, 140, 140), fill=(139, 69, 19)) # necrotic center

results = classifier(img)
print("\nInference Results on Synthetic Leaf:", flush=True)
for r in results:
    print(f"  {r['label']}: {r['score']:.4f}", flush=True)
