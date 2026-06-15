"""
Wallet Routes
"""
from typing import Optional
from fastapi import APIRouter, HTTPException, status, Depends, Query
from pydantic import BaseModel

from app.services import wallet_service
from app.utils.security import get_current_user_id

router = APIRouter(prefix="/wallets", tags=["Wallets"])


class CreateWalletRequest(BaseModel):
    name: str
    blockchain: str
    password: str = ""  # Optional for now


class ImportWalletRequest(BaseModel):
    name: str
    blockchain: str
    mnemonic: Optional[str] = None
    private_key: Optional[str] = None
    password: str = ""


class SendTransactionRequest(BaseModel):
    to: str
    amount: float
    password: str = ""
    gas_price: Optional[float] = None


class DeleteWalletRequest(BaseModel):
    password: str = ""


@router.post("/create", status_code=status.HTTP_201_CREATED)
async def create_wallet(data: CreateWalletRequest, user_id: str = Depends(get_current_user_id)):
    """Create a new cryptocurrency wallet"""
    try:
        result = await wallet_service.create_wallet(user_id, data.name, data.blockchain)
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/import", status_code=status.HTTP_201_CREATED)
async def import_wallet(data: ImportWalletRequest, user_id: str = Depends(get_current_user_id)):
    """Import an existing wallet using seed phrase or private key"""
    try:
        result = await wallet_service.import_wallet(
            user_id, data.name, data.blockchain,
            mnemonic=data.mnemonic, private_key=data.private_key
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.get("")
async def get_wallets(user_id: str = Depends(get_current_user_id)):
    """Get all wallets for the authenticated user"""
    try:
        result = await wallet_service.get_wallets(user_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.get("/{wallet_id}")
async def get_wallet(wallet_id: str, user_id: str = Depends(get_current_user_id)):
    """Get a specific wallet by ID"""
    try:
        result = await wallet_service.get_wallet(user_id, wallet_id)
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.get("/{wallet_id}/balance")
async def get_wallet_balance(wallet_id: str, user_id: str = Depends(get_current_user_id)):
    """Get live balance for a wallet"""
    try:
        result = await wallet_service.get_wallet_balance(user_id, wallet_id)
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.get("/{wallet_id}/transactions")
async def get_transactions(
    wallet_id: str,
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    user_id: str = Depends(get_current_user_id)
):
    """Get transaction history for a wallet"""
    try:
        result = await wallet_service.get_transactions(user_id, wallet_id, limit, offset)
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))


@router.post("/{wallet_id}/send")
async def send_transaction(
    wallet_id: str,
    data: SendTransactionRequest,
    user_id: str = Depends(get_current_user_id)
):
    """Send a cryptocurrency transaction"""
    try:
        result = await wallet_service.send_transaction(
            user_id, wallet_id, data.to, data.amount,
            data.password, data.gas_price
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.delete("/{wallet_id}")
async def delete_wallet(wallet_id: str, user_id: str = Depends(get_current_user_id)):
    """Delete a wallet"""
    try:
        result = await wallet_service.delete_wallet(user_id, wallet_id)
        return result
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
