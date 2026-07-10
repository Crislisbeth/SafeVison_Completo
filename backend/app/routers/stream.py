import cv2
import numpy as np
import base64
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.services.detection_service import DetectionService

from typing import List

router = APIRouter()

admin_connections: List[WebSocket] = []

@router.websocket("/admin_ws")
async def admin_websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    admin_connections.append(websocket)
    try:
        while True:
            # Just keep the connection open
            await websocket.receive_text()
    except WebSocketDisconnect:
        admin_connections.remove(websocket)
    except Exception as e:
        print(f"Admin WebSocket error: {e}")
        try:
            admin_connections.remove(websocket)
        except:
            pass

@router.websocket("/ws/{camera_id}")
async def websocket_endpoint(websocket: WebSocket, camera_id: str, user_email: str = None):
    await websocket.accept()
    try:
        while True:
            # Receive frame from client (expected base64 encoded JPEG)
            data = await websocket.receive_text()
            
            # Remove header if present (e.g. data:image/jpeg;base64,...)
            if "," in data:
                data = data.split(",")[1]
            
            # Decode base64 string to bytes
            img_bytes = base64.b64decode(data)
            
            # Convert bytes to numpy array
            nparr = np.frombuffer(img_bytes, np.uint8)
            frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            
            if frame is not None:
                # Process the frame using our service
                result = await DetectionService.process_frame(frame, user_email)
                
                # Send the detection results back to the client
                # To save bandwidth for the public user, we can remove the base64 image from their response
                user_result = dict(result)
                user_result.pop('annotated_b64', None)
                await websocket.send_json(user_result)
                
                # Broadcast to all connected admins
                if admin_connections:
                    broadcast_data = dict(result)
                    broadcast_data['camera_id'] = camera_id
                    # We broadcast the full data including annotated_b64
                    for admin_ws in admin_connections.copy():
                        try:
                            await admin_ws.send_json(broadcast_data)
                        except Exception:
                            admin_connections.remove(admin_ws)
            else:
                await websocket.send_json({"error": "Invalid frame"})
                
    except WebSocketDisconnect:
        print(f"Client disconnected from camera {camera_id}")
    except Exception as e:
        print(f"WebSocket error: {e}")
        try:
            await websocket.close()
        except:
            pass
