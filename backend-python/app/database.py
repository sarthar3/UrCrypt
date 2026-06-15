"""Database Connection"""
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings
import logging

logger = logging.getLogger(__name__)

class Database:
    client: AsyncIOMotorClient = None
    db = None

db = Database()

async def connect_to_mongo():
    try:
        db.client = AsyncIOMotorClient(
            settings.MONGODB_URL,
            serverSelectionTimeoutMS=5000,
            tlsAllowInvalidCertificates=True  # For development only
        )
        db.db = db.client[settings.DATABASE_NAME]
        await db.client.admin.command('ping')
        logger.info("✓ Connected to MongoDB Atlas")
        await create_indexes()
    except Exception as e:
        logger.error(f"⚠️  MongoDB connection failed: {e}")
        logger.warning("⚠️  Running without database - API will have limited functionality")
        db.client = None
        db.db = None

async def close_mongo_connection():
    if db.client:
        db.client.close()

async def create_indexes():
    await db.db.users.create_index("email", unique=True)
    await db.db.users.create_index("username", unique=True)
    await db.db.wallets.create_index([("user_id", 1), ("blockchain", 1)])
    await db.db.wallets.create_index("address", unique=True)

def get_database():
    return db.db
