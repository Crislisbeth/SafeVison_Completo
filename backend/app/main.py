from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.mongodb import connect_db, close_db

from app.routers import auth, detection, admin, stream

app = FastAPI(
    title=settings.APP_NAME,
    description="Sistema de detección de mascarilla y casco",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Servir archivos estáticos (para las imágenes guardadas)
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.on_event("startup")
async def startup():
    await connect_db()

@app.on_event("shutdown")
async def shutdown():
    await close_db()

@app.get("/")
async def root():
    return {"message": "SafeVision API está funcionando correctamente"}

app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(detection.router, prefix="/api/detection", tags=["Detección"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
app.include_router(stream.router, prefix="/api/stream", tags=["Stream"])