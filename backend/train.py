from ultralytics import YOLO

print("🚀 Iniciando entrenamiento del modelo SafeVision (Casco + Mascarilla)...\n")

# Cargar modelo pre-entrenado
model = YOLO("yolov8n.pt")

# Entrenamiento
results = model.train(
    data="dataset/data.yaml",
    epochs=50,              # Baja a 30 si quieres que sea más rápido
    imgsz=640,
    batch=16,
    name="safevision_helmet_mask",
    patience=15,
    pretrained=True,
    optimizer="auto",
    seed=42
)

print("\n✅ ¡Entrenamiento completado exitosamente!")
print("📁 Mejor modelo guardado en:")
print("   runs/detect/safevision_helmet_mask/weights/best.pt")