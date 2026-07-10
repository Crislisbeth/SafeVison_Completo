from ultralytics import YOLO

# Cargar modelo base
model = YOLO("models/yolov8n.pt")

# Entrenar con dataset (ejemplo con dataset combinado)
results = model.train(
    data="dataset.yaml",      # ← Debes crear este archivo
    epochs=50,
    imgsz=640,
    batch=16,
    name="safevision_mask_helmet",
    patience=10,
    pretrained=True
)

# Exportar el mejor modelo
model.export(format="pt")
print("Entrenamiento terminado. Modelo guardado en: runs/detect/safevision_mask_helmet/weights/best.pt")