from ultralytics import YOLO

print("🚀 Iniciando entrenamiento del modelo SafeVision...")

# Cargar modelo base
model = YOLO("yolov8n.pt")

# Entrenamiento
results = model.train(
    data="dataset/data.yaml",
    epochs=60,           # Puedes bajar a 30 si quieres probar rápido
    imgsz=640,
    batch=16,
    name="safevision_helmet_mask",
    patience=15,
    pretrained=True,
    optimizer="auto",
    seed=42
)

print("\n✅ ¡Entrenamiento finalizado!")
print(f"Modelo guardado en: runs/detect/safevision_helmet_mask/weights/best.pt")