from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings

client = None
db = None

async def connect_db():
    global client, db
    try:
        client = AsyncIOMotorClient(settings.MONGO_URI)
        db = client[settings.MONGO_DB_NAME]
        print(f"✅ Conectado a MongoDB - Base de datos: {settings.MONGO_DB_NAME}")
    except Exception as e:
        print(f"❌ Error conectando a MongoDB: {e}")

async def close_db():
    global client
    if client:
        client.close()
        print("🔌 Conexión MongoDB cerrada")

def get_db():
    if db is None:
        raise Exception("Base de datos no inicializada. Verifica la conexión.")
    return db