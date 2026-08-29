from transformers import pipeline

classifier = pipeline("image-classification", model="wambugu71/crop_leaf_diseases_vit")
labels = classifier.model.config.id2label
print("Total classes:", len(labels))
for k, v in sorted(labels.items()):
    print(f"  {k}: {v}")
