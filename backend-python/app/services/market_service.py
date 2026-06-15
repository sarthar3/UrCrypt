"""
Market Service - CoinGecko price data, charts, trending, search
"""
import httpx
from typing import Optional, List
import asyncio

COINGECKO_BASE = "https://api.coingecko.com/api/v3"

# Simple in-memory cache to respect rate limits
_cache: dict = {}
_cache_ttl: dict = {}

import time


def _is_cache_valid(key: str, ttl_seconds: int = 60) -> bool:
    if key not in _cache_ttl:
        return False
    return time.time() - _cache_ttl[key] < ttl_seconds


def _set_cache(key: str, value):
    _cache[key] = value
    _cache_ttl[key] = time.time()


def _get_cache(key: str):
    return _cache.get(key)


async def get_market_prices(
    vs_currency: str = "usd",
    page: int = 1,
    per_page: int = 50,
    order: str = "market_cap_desc",
) -> List[dict]:
    """Get market prices for top cryptocurrencies"""
    cache_key = f"market_{vs_currency}_{page}_{per_page}_{order}"
    if _is_cache_valid(cache_key, 30):
        return _get_cache(cache_key)

    params = {
        "vs_currency": vs_currency,
        "order": order,
        "per_page": per_page,
        "page": page,
        "sparkline": "true",
        "price_change_percentage": "1h,24h,7d",
    }

    try:
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.get(f"{COINGECKO_BASE}/coins/markets", params=params)
            response.raise_for_status()
            data = response.json()
            _set_cache(cache_key, data)
            return data
    except Exception as e:
        # Return cached data even if stale
        cached = _get_cache(cache_key)
        if cached:
            return cached
        raise Exception(f"Failed to fetch market data: {str(e)}")


async def get_coin_detail(coin_id: str) -> dict:
    """Get detailed information for a specific coin"""
    cache_key = f"coin_{coin_id}"
    if _is_cache_valid(cache_key, 60):
        return _get_cache(cache_key)

    params = {
        "localization": "false",
        "tickers": "false",
        "market_data": "true",
        "community_data": "false",
        "developer_data": "false",
    }

    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.get(f"{COINGECKO_BASE}/coins/{coin_id}", params=params)
        response.raise_for_status()
        data = response.json()
        _set_cache(cache_key, data)
        return data


async def get_coin_chart(coin_id: str, vs_currency: str = "usd", days: int = 7) -> dict:
    """Get price chart data for a coin"""
    cache_key = f"chart_{coin_id}_{vs_currency}_{days}"
    if _is_cache_valid(cache_key, 120):
        return _get_cache(cache_key)

    params = {
        "vs_currency": vs_currency,
        "days": days,
        "interval": "daily" if days > 30 else "hourly" if days > 1 else "minutely",
    }

    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.get(f"{COINGECKO_BASE}/coins/{coin_id}/market_chart", params=params)
        response.raise_for_status()
        data = response.json()

        # Format the response for the frontend
        formatted = {
            "prices": [{"timestamp": p[0], "price": p[1]} for p in data.get("prices", [])],
            "volumes": [{"timestamp": v[0], "volume": v[1]} for v in data.get("total_volumes", [])],
            "market_caps": [{"timestamp": m[0], "market_cap": m[1]} for m in data.get("market_caps", [])],
        }
        _set_cache(cache_key, formatted)
        return formatted


async def get_trending_coins() -> List[dict]:
    """Get trending coins from CoinGecko"""
    cache_key = "trending"
    if _is_cache_valid(cache_key, 300):
        return _get_cache(cache_key)

    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.get(f"{COINGECKO_BASE}/search/trending")
        response.raise_for_status()
        data = response.json()
        coins = [item["item"] for item in data.get("coins", [])]
        _set_cache(cache_key, coins)
        return coins


async def search_coins(query: str) -> List[dict]:
    """Search for coins by name or symbol"""
    cache_key = f"search_{query.lower()}"
    if _is_cache_valid(cache_key, 300):
        return _get_cache(cache_key)

    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.get(f"{COINGECKO_BASE}/search", params={"query": query})
        response.raise_for_status()
        data = response.json()
        coins = data.get("coins", [])[:20]  # Limit to 20 results
        _set_cache(cache_key, coins)
        return coins


async def get_global_stats() -> dict:
    """Get global crypto market statistics"""
    cache_key = "global_stats"
    if _is_cache_valid(cache_key, 120):
        return _get_cache(cache_key)

    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.get(f"{COINGECKO_BASE}/global")
        response.raise_for_status()
        data = response.json().get("data", {})
        _set_cache(cache_key, data)
        return data


async def get_simple_prices(coin_ids: List[str], vs_currencies: List[str] = ["usd"]) -> dict:
    """Get simple price data for multiple coins"""
    ids = ",".join(coin_ids)
    currencies = ",".join(vs_currencies)
    cache_key = f"simple_{ids}_{currencies}"

    if _is_cache_valid(cache_key, 30):
        return _get_cache(cache_key)

    params = {
        "ids": ids,
        "vs_currencies": currencies,
        "include_24hr_change": "true",
        "include_market_cap": "true",
    }

    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.get(f"{COINGECKO_BASE}/simple/price", params=params)
        response.raise_for_status()
        data = response.json()
        _set_cache(cache_key, data)
        return data
