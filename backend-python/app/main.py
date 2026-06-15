"""Main FastAPI Application"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from datetime import datetime
import uvicorn
import logging

from app.config import settings
from app.database import connect_to_mongo, close_mongo_connection

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("🚀 Starting Ur_Crypt API...")
    await connect_to_mongo()
    logger.info("✓ All services initialized")
    yield
    # Shutdown
    await close_mongo_connection()
    logger.info("👋 Shutting down Ur_Crypt API")


app = FastAPI(
    title="Ur_Crypt API",
    description="Complete Cryptocurrency Platform - Python Backend",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
from app.routes.auth import router as auth_router
from app.routes.wallets import router as wallets_router
from app.routes.market import router as market_router
from app.routes.users import router as users_router
from app.routes.trading import router as trading_router

API_PREFIX = "/api/v1"

app.include_router(auth_router, prefix=API_PREFIX)
app.include_router(wallets_router, prefix=API_PREFIX)
app.include_router(market_router, prefix=API_PREFIX)
app.include_router(users_router, prefix=API_PREFIX)
app.include_router(trading_router, prefix=API_PREFIX)


@app.get("/health")
async def health():
    return {"status": "ok", "timestamp": datetime.utcnow().isoformat()}


@app.get("/")
async def root():
    return {
        "message": "Welcome to Ur_Crypt API",
        "docs": "/api/docs",
        "version": "1.0.0",
    }


if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=5000, reload=True)
