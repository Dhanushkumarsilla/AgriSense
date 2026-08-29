import io
import time
from PIL import Image
from transformers import pipeline

print("Loading Models...", flush=True)
t0 = time.time()
vit_crops = pipeline("image-classification", model="wambugu71/crop_leaf_diseases_vit")
swin_plants = pipeline("image-classification", model="gianlab/swin-tiny-patch4-window7-224-finetuned-plantdisease")
print(f"Both models loaded in {time.time() - t0:.2f}s", flush=True)

# Test inference
img = Image.new("RGB", (224, 224), color=(46, 139, 87))
t1 = time.time()
res1 = vit_crops(img)
t2 = time.time()
res2 = swin_plants(img)
t3 = time.time()

print(f"\nViT Crops inference: {t2 - t1:.3f}s. Top result: {res1[0]}")
print(f"Swin Plants inference: {t3 - t2:.3f}s. Top result: {res2[0]}")
