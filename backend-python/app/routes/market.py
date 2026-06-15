"""
Market Data Routes
"""
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query

from app.services import market_service

router = APIRouter(prefix="/market", tags=["Market"])


@router.get("/prices")
async def get_market_prices(
    vs_currency: str = Query("usd"),
    page: int = Query(1, ge=1),
    per_page: int = Query(50, ge=1, le=250),
    order: str = Query("market_cap_desc"),
):
    """Get cryptocurrency market prices"""
    try:
        result = await market_service.get_market_prices(vs_currency, page, per_page, order)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/coins/{coin_id}")
async def get_coin_detail(coin_id: str):
    """Get detailed information for a specific coin"""
    try:
        result = await market_service.get_coin_detail(coin_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/coins/{coin_id}/chart")
async def get_coin_chart(
    coin_id: str,
    vs_currency: str = Query("usd"),
    days: int = Query(7, ge=1, le=365),
):
    """Get price chart data for a coin"""
    try:
        result = await market_service.get_coin_chart(coin_id, vs_currency, days)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/trending")
async def get_trending():
    """Get trending cryptocurrencies"""
    try:
        result = await market_service.get_trending_coins()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/search")
async def search_coins(q: str = Query(..., min_length=1)):
    """Search for coins by name or symbol"""
    try:
        result = await market_service.search_coins(q)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/global")
async def get_global_stats():
    """Get global crypto market statistics"""
    try:
        result = await market_service.get_global_stats()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/simple/prices")
async def get_simple_prices(
    ids: str = Query(..., description="Comma-separated coin IDs"),
    vs_currencies: str = Query("usd", description="Comma-separated currencies"),
):
    """Get simple price data for multiple coins"""
    try:
        coin_ids = [c.strip() for c in ids.split(",")]
        currencies = [c.strip() for c in vs_currencies.split(",")]
        result = await market_service.get_simple_prices(coin_ids, currencies)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
