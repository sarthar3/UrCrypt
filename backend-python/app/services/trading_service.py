from datetime import datetime
from bson import ObjectId
from app.database import get_database

async def place_order(user_id: str, order_data: dict) -> dict:
    """Place a new trading order and save to MongoDB"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    # Fetch wallet to verify it exists
    wallet = await db.wallets.find_one({"_id": ObjectId(order_data["walletId"]), "user_id": user_id})
    if not wallet:
        raise ValueError("Wallet not found")

    amount = order_data["amount"]
    price = order_data["price"]
    total = amount * price

    order_doc = {
        "user_id": user_id,
        "wallet_id": order_data["walletId"],
        "coin_id": order_data["coinId"],
        "coin_symbol": order_data["coinSymbol"],
        "type": order_data["type"],
        "order_type": order_data["orderType"],
        "amount": amount,
        "price": price,
        "total": total,
        "status": "FILLED",  # Fill order automatically for MVP/demo
        "created_at": datetime.utcnow(),
    }

    result = await db.orders.insert_one(order_doc)
    order_doc["_id"] = result.inserted_id
    
    return {
        "id": str(order_doc["_id"]),
        "type": order_doc["type"],
        "orderType": order_doc["order_type"],
        "coinId": order_doc["coin_id"],
        "coinSymbol": order_doc["coin_symbol"],
        "amount": order_doc["amount"],
        "price": order_doc["price"],
        "total": order_doc["total"],
        "status": order_doc["status"],
        "createdAt": order_doc["created_at"].isoformat(),
    }

async def get_trade_history(user_id: str) -> list:
    """Get trade history for a user from MongoDB"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    cursor = db.orders.find({"user_id": user_id}).sort("created_at", -1)
    orders = await cursor.to_list(length=100)

    formatted = []
    for order in orders:
        formatted.append({
            "id": str(order["_id"]),
            "type": order["type"],
            "orderType": order.get("order_type", "MARKET"),
            "coinId": order.get("coin_id", ""),
            "coinSymbol": order.get("coin_symbol", ""),
            "amount": order.get("amount", 0.0),
            "price": order.get("price", 0.0),
            "total": order.get("total", 0.0),
            "status": order.get("status", "FILLED"),
            "createdAt": order["created_at"].isoformat() if isinstance(order["created_at"], datetime) else order["created_at"],
        })
    return formatted
