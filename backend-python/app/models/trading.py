from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class OrderCreate(BaseModel):
    coinId: str
    coinSymbol: str
    type: str  # BUY, SELL
    orderType: str  # MARKET, LIMIT
    amount: float
    price: float
    walletId: str

class OrderResponse(BaseModel):
    id: str
    type: str
    orderType: str
    coinId: str
    coinSymbol: str
    amount: float
    price: float
    total: float
    status: str
    createdAt: str
