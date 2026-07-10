from datetime import datetime
import os
import uuid
import cv2
import base64
from app.ml.model import load_models
from app.db.mongodb import get_db

class DetectionService:
    @staticmethod
    async def process_frame(frame, user_email: str = None):
        yolo_model, _, _ = load_models()
        # Aumentamos el confidence threshold a 0.45 para mayor precisión y menos falsos positivos
        results = yolo_model(frame, conf=0.45)[0]
        
        detections = []
        person_count = 0
        global_has_mask = False
        global_has_helmet = False
        
        for r in results.boxes.data.tolist():
            x1, y1, x2, y2, conf, cls = map(float, r)
            class_name = yolo_model.names[int(cls)].upper()
            
            # Cualquier detección (W, WH, WM, WHM) es una persona en la zona de trabajo
            if class_name in ["W", "WH", "WM", "WHM", "PERSON"]:
                person_count += 1
                
                m_mask = False
                m_helmet = False
                
                if class_name in ["WM", "WHM"]:
                    m_mask = True
                    global_has_mask = True
                
                if class_name in ["WH", "WHM"]:
                    m_helmet = True
                    global_has_helmet = True
                
                # Para mostrar nombres más claros en el frontend
                if m_mask and m_helmet:
                    det_name = "Con_Casco_Y_Mascarilla"
                elif m_mask:
                    det_name = "Solo_Mascarilla"
                elif m_helmet:
                    det_name = "Solo_Casco"
                else:
                    det_name = "Sin_Proteccion"
                    
                detections.append({
                    "class": det_name,
                    "confidence": round(conf, 4),
                    "bbox": [int(x1), int(y1), int(x2), int(y2)]
                })
        
        annotated_frame = results.plot()
        annotated_b64 = None
        try:
            _, buffer = cv2.imencode('.jpg', annotated_frame)
            annotated_b64 = base64.b64encode(buffer).decode('utf-8')
        except Exception as e:
            print(f"Error encoding frame: {e}")

        image_url = None
        # Solo guardamos evidencia si hay personas y alguna no tiene mascarilla o casco
        if person_count > 0 and (not global_has_mask or not global_has_helmet):
            try:
                filename = f"captura_{uuid.uuid4().hex[:8]}.jpg"
                filepath = os.path.join("static", "uploads", filename)
                
                # Asegurar que el directorio exista
                os.makedirs(os.path.dirname(filepath), exist_ok=True)
                
                # Guardar la imagen
                cv2.imwrite(filepath, annotated_frame)
                image_url = f"/static/uploads/{filename}"
            except Exception as e:
                print(f"Error guardando captura: {e}")

        doc = {
            "timestamp": datetime.utcnow(),
            "detections": detections,
            "total_persons": person_count,
            "has_mask": global_has_mask,
            "has_helmet": global_has_helmet,
            "image_url": image_url,
            "user_email": user_email or "Anónimo"
        }
        
        db = get_db()
        result = await db.detections.insert_one(doc)
        
        return {
            "id": str(result.inserted_id),
            "timestamp": doc["timestamp"].isoformat(),
            "detections": detections,
            "total_persons": person_count,
            "has_mask": global_has_mask,
            "has_helmet": global_has_helmet,
            "image_url": image_url,
            "user_email": user_email or "Anónimo",
            "annotated_b64": annotated_b64
        }