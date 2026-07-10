from ultralytics import YOLO
import torch
from app.core.config import settings

yolo_model = None

def load_models():
    global yolo_model
    
    # Cargar YOLO con parche para PyTorch 2.6+ (weights_only por defecto a True)
    if yolo_model is None:
        _original_load = torch.load
        def _patched_load(*args, **kwargs):
            kwargs['weights_only'] = False
            return _original_load(*args, **kwargs)
        
        # Aplicamos el parche temporalmente
        torch.load = _patched_load
        try:
            yolo_model = YOLO(settings.MODEL_PATH)
            print(f"✅ Modelo YOLO cargado correctamente: {settings.MODEL_PATH}")
        finally:
            # Restauramos el comportamiento original
            torch.load = _original_load
        
    return yolo_model, None, None