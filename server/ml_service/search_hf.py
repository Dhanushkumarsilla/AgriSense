from huggingface_hub import HfApi

api = HfApi()
models = list(api.list_models(search="plant disease", limit=15))
print("Found models for 'plant disease':")
for m in models:
    print(" -", m.id)

models2 = list(api.list_models(search="plantvillage", limit=15))
print("\nFound models for 'plantvillage':")
for m in models2:
    print(" -", m.id)

models3 = list(api.list_models(search="crop disease", limit=15))
print("\nFound models for 'crop disease':")
for m in models3:
    print(" -", m.id)
