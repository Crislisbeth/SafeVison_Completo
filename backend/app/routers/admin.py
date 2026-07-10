from fastapi import APIRouter, HTTPException
from typing import Optional
from bson import ObjectId
from app.db.mongodb import get_db

router = APIRouter()

@router.get("/detections")
async def get_detections(page: int = 1, limit: int = 10):
    db = get_db()
    skip = (page - 1) * limit
    total = await db.detections.count_documents({})
    detections = await db.detections.find().sort("timestamp", -1).skip(skip).to_list(limit)
    for d in detections:
        d["id"] = str(d.pop("_id"))
    return {
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": (total + limit - 1) // limit,
        "detections": detections
    }

@router.get("/stats")
async def get_stats():
    db = get_db()
    total = await db.detections.count_documents({})
    with_mask = await db.detections.count_documents({"has_mask": True})
    with_helmet = await db.detections.count_documents({"has_helmet": True})
    
    return {
        "total_detections": total,
        "with_mask": with_mask,
        "with_helmet": with_helmet
    }

@router.get("/users")
async def get_users():
    """Returns unique users who have detections, with their detection counts."""
    db = get_db()
    pipeline = [
        {"$group": {
            "_id": "$user_email",
            "total_detections": {"$sum": 1},
            "infractions": {"$sum": {"$cond": [
                {"$or": [{"$eq": ["$has_mask", False]}, {"$eq": ["$has_helmet", False]}]}, 1, 0
            ]}},
            "last_seen": {"$max": "$timestamp"}
        }},
        {"$sort": {"last_seen": -1}}
    ]
    users = await db.detections.aggregate(pipeline).to_list(None)
    return [{"email": u["_id"], "total_detections": u["total_detections"], "infractions": u["infractions"], "last_seen": u["last_seen"]} for u in users]

@router.delete("/detections/by-user")
async def delete_detections_by_user(email: Optional[str] = None):
    """Deletes all detections associated with a given user email, or anonymous if none provided."""
    db = get_db()
    
    if not email or email == "null" or email == "Anónimo":
        result = await db.detections.delete_many({"user_email": {"$in": [None, "Anónimo"]}})
        email_label = "Anónimo"
    else:
        result = await db.detections.delete_many({"user_email": email})
        email_label = email
        
    return {"deleted_count": result.deleted_count, "message": f"Se eliminaron {result.deleted_count} detecciones del usuario {email_label}"}

@router.delete("/detections/{detection_id}")
async def delete_detection(detection_id: str):
    """Deletes a single detection by its ID."""
    db = get_db()
    try:
        object_id = ObjectId(detection_id)
    except Exception:
        raise HTTPException(status_code=400, detail="ID inválido")
    result = await db.detections.delete_one({"_id": object_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Detección no encontrada")
    return {"message": "Detección eliminada correctamente"}