from fastapi import APIRouter, HTTPException, status, Depends
from app.models.trading import OrderCreate, OrderResponse
from app.services import trading_service
from app.utils.security import get_current_user_id
from typing import List

router = APIRouter(prefix="/trading", tags=["Trading"])

@router.post("/place", response_model=OrderResponse)
async def place_order(order: OrderCreate, user_id: str = Depends(get_current_user_id)):
    """Place a new trading order"""
    try:
        result = await trading_service.place_order(user_id, order.model_dump())
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.get("/history", response_model=List[OrderResponse])
async def get_trade_history(user_id: str = Depends(get_current_user_id)):
    """Get trade history for the user"""
    try:
        result = await trading_service.get_trade_history(user_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
