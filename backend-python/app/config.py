"""Application Configuration"""
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    # MongoDB
    MONGODB_URL: str
    DATABASE_NAME: str = "ur_crypt"
    
    # JWT
    JWT_SECRET: str
    JWT_ALGORITHM: str = "HS256"
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    JWT_REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # Encryption
    ENCRYPTION_KEY: str
    
    # Redis (Optional)
    REDIS_HOST: str = "localhost"
    REDIS_PORT: int = 6379
    REDIS_PASSWORD: str = ""
    REDIS_DB: int = 0
    
    # API Keys
    BLOCKCHAIR_API_KEY: str = ""
    COINGECKO_API_KEY: str = ""
    TESTMAIL_API_KEY: str = ""
    TESTMAIL_NAMESPACE: str = ""
    
    # Blockchain RPCs
    ETHEREUM_RPC: str = "https://eth.llamarpc.com"
    POLYGON_RPC: str = "https://polygon-rpc.com"
    BSC_RPC: str = "https://bsc-dataseed.binance.org"
    ARBITRUM_RPC: str = "https://arb1.arbitrum.io/rpc"
    BASE_RPC: str = "https://mainnet.base.org"
    
    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"  # Ignore extra fields in .env
    )

settings = Settings()
