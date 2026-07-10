from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "SafeVision - Detector de Mascarilla y Casco"
    MONGO_URI: str
    MONGO_DB_NAME: str = "safevision"
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    # Usaremos tu modelo YOLO entrenado
    MODEL_PATH: str = "models/best_safevision.pt"

    class Config:
        env_file = ".env"

settings = Settings()