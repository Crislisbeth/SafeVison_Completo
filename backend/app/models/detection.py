from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional

class DetectionResponse(BaseModel):
    id: str
    timestamp: datetime
    detections: List[dict]
    total_persons: int
    has_mask: bool
    has_helmet: bool
    image_url: Optional[str] = None