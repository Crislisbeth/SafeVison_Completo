from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from fastapi.responses import JSONResponse
import cv2
import numpy as np
from app.services.detection_service import DetectionService

router = APIRouter()

@router.post("/image")
async def detect_image(file: UploadFile = File(...), user_email: str = Form(None)):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="El archivo debe ser una imagen")
    
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    if frame is None:
        raise HTTPException(status_code=400, detail="No se pudo procesar la imagen")
    
    result = await DetectionService.process_frame(frame, user_email)
    return JSONResponse(content=result)