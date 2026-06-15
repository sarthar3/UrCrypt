"""
Wallet Models
"""
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from bson import ObjectId
from .user import PyObjectId

class WalletModel(BaseModel):
    """Wallet database model"""
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    user_id: str
    name: str
    blockchain: str  # ETHEREUM, POLYGON, BSC, ARBITRUM, BASE
    address: str
    encrypted_private_key: str
    encrypted_mnemonic: Optional[str] = None
    is_imported: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

class WalletCreate(BaseModel):
    """Wallet creation model"""
    name: str
    blockchain: str
    
    class Config:
        json_schema_extra = {
            "example": {
                "name": "My Main Wallet",
                "blockchain": "ETHEREUM"
            }
        }

class WalletImport(BaseModel):
    """Wallet import model"""
    name: str
    blockchain: str
    mnemonic: Optional[str] = None
    private_key: Optional[str] = None

class WalletResponse(BaseModel):
    """Wallet response model"""
    id: str
    name: str
    blockchain: str
    address: str
    balance: Optional[str] = None
    created_at: datetime
    
    class Config:
        json_schema_extra = {
            "example": {
                "id": "507f1f77bcf86cd799439011",
                "name": "My Main Wallet",
                "blockchain": "ETHEREUM",
                "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
                "balance": "1.5",
                "created_at": "2024-01-01T00:00:00"
            }
        }

class WalletBalanceResponse(BaseModel):
    """Wallet balance response"""
    balance: str
    symbol: str
    usd_value: Optional[float] = None

# Made with Bob
