"""
Wallet Service - Create, import, balance, send transactions
"""
from datetime import datetime
from typing import Optional
from bson import ObjectId
import httpx

from app.database import get_database
from app.utils.crypto_utils import encrypt_private_key, decrypt_private_key, encrypt_mnemonic, decrypt_mnemonic
from app.config import settings


BLOCKCHAIN_RPCS = {
    "ETHEREUM": settings.ETHEREUM_RPC,
    "POLYGON": settings.POLYGON_RPC,
    "BSC": settings.BSC_RPC,
    "ARBITRUM": settings.ARBITRUM_RPC,
    "BASE": settings.BASE_RPC,
}

BLOCKCHAIN_SYMBOLS = {
    "ETHEREUM": "ETH",
    "POLYGON": "MATIC",
    "BSC": "BNB",
    "ARBITRUM": "ETH",
    "BASE": "ETH",
}


def _generate_eth_wallet():
    """Generate a new Ethereum-compatible wallet"""
    try:
        from eth_account import Account
        Account.enable_unaudited_hdwallet_features()
        account, mnemonic = Account.create_with_mnemonic()
        return {
            "address": account.address,
            "private_key": account.key.hex(),
            "mnemonic": mnemonic,
        }
    except Exception:
        # Fallback: generate without mnemonic
        from eth_account import Account
        account = Account.create()
        return {
            "address": account.address,
            "private_key": account.key.hex(),
            "mnemonic": None,
        }


def _import_from_mnemonic(mnemonic: str, blockchain: str):
    """Import a wallet from a BIP39 mnemonic phrase"""
    from eth_account import Account
    Account.enable_unaudited_hdwallet_features()
    account = Account.from_mnemonic(mnemonic)
    return {
        "address": account.address,
        "private_key": account.key.hex(),
    }


def _import_from_private_key(private_key: str, blockchain: str):
    """Import a wallet from a private key"""
    from eth_account import Account
    if not private_key.startswith("0x"):
        private_key = "0x" + private_key
    account = Account.from_key(private_key)
    return {
        "address": account.address,
        "private_key": private_key,
    }


async def _get_eth_balance(address: str, rpc_url: str) -> str:
    """Get ETH/EVM balance from RPC node"""
    payload = {
        "jsonrpc": "2.0",
        "method": "eth_getBalance",
        "params": [address, "latest"],
        "id": 1,
    }
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.post(rpc_url, json=payload)
            result = response.json()
            balance_wei = int(result["result"], 16)
            balance_eth = balance_wei / 10**18
            return f"{balance_eth:.8f}"
    except Exception:
        return "0.00000000"


def _wallet_doc_to_response(wallet: dict) -> dict:
    """Convert MongoDB wallet document to API response (no private key)"""
    return {
        "id": str(wallet["_id"]),
        "name": wallet["name"],
        "blockchain": wallet["blockchain"],
        "address": wallet["address"],
        "balance": wallet.get("balance", "0.00000000"),
        "is_imported": wallet.get("is_imported", False),
        "created_at": wallet["created_at"].isoformat(),
    }


async def create_wallet(user_id: str, name: str, blockchain: str) -> dict:
    """Create a new HD wallet"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    if blockchain not in BLOCKCHAIN_RPCS:
        raise ValueError(f"Unsupported blockchain: {blockchain}")

    # Generate wallet
    wallet_data = _generate_eth_wallet()

    # Encrypt sensitive data
    encrypted_pk = encrypt_private_key(wallet_data["private_key"])
    encrypted_mnemonic = encrypt_mnemonic(wallet_data["mnemonic"]) if wallet_data["mnemonic"] else None

    wallet_doc = {
        "user_id": user_id,
        "name": name,
        "blockchain": blockchain,
        "address": wallet_data["address"],
        "encrypted_private_key": encrypted_pk,
        "encrypted_mnemonic": encrypted_mnemonic,
        "is_imported": False,
        "balance": "0.00000000",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
    }

    result = await db.wallets.insert_one(wallet_doc)
    wallet_doc["_id"] = result.inserted_id

    return _wallet_doc_to_response(wallet_doc)


async def import_wallet(user_id: str, name: str, blockchain: str,
                        mnemonic: Optional[str] = None, private_key: Optional[str] = None) -> dict:
    """Import an existing wallet"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    if blockchain not in BLOCKCHAIN_RPCS:
        raise ValueError(f"Unsupported blockchain: {blockchain}")

    if not mnemonic and not private_key:
        raise ValueError("Must provide either mnemonic or private key")

    if mnemonic:
        wallet_data = _import_from_mnemonic(mnemonic, blockchain)
    else:
        wallet_data = _import_from_private_key(private_key, blockchain)

    # Check if address already exists for this user
    existing = await db.wallets.find_one({"user_id": user_id, "address": wallet_data["address"]})
    if existing:
        raise ValueError("This wallet is already imported")

    encrypted_pk = encrypt_private_key(wallet_data["private_key"])
    encrypted_mnemonic = encrypt_mnemonic(mnemonic) if mnemonic else None

    wallet_doc = {
        "user_id": user_id,
        "name": name,
        "blockchain": blockchain,
        "address": wallet_data["address"],
        "encrypted_private_key": encrypted_pk,
        "encrypted_mnemonic": encrypted_mnemonic,
        "is_imported": True,
        "balance": "0.00000000",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
    }

    result = await db.wallets.insert_one(wallet_doc)
    wallet_doc["_id"] = result.inserted_id

    return _wallet_doc_to_response(wallet_doc)


async def get_wallets(user_id: str) -> list:
    """Get all wallets for a user"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    cursor = db.wallets.find({"user_id": user_id})
    wallets = await cursor.to_list(length=100)
    return [_wallet_doc_to_response(w) for w in wallets]


async def get_wallet(user_id: str, wallet_id: str) -> dict:
    """Get a specific wallet"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    wallet = await db.wallets.find_one({"_id": ObjectId(wallet_id), "user_id": user_id})
    if not wallet:
        raise ValueError("Wallet not found")

    return _wallet_doc_to_response(wallet)


async def get_wallet_balance(user_id: str, wallet_id: str) -> dict:
    """Get live balance for a wallet"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    wallet = await db.wallets.find_one({"_id": ObjectId(wallet_id), "user_id": user_id})
    if not wallet:
        raise ValueError("Wallet not found")

    rpc_url = BLOCKCHAIN_RPCS.get(wallet["blockchain"], settings.ETHEREUM_RPC)
    balance = await _get_eth_balance(wallet["address"], rpc_url)
    symbol = BLOCKCHAIN_SYMBOLS.get(wallet["blockchain"], "ETH")

    # Update cached balance
    await db.wallets.update_one(
        {"_id": wallet["_id"]},
        {"$set": {"balance": balance, "updated_at": datetime.utcnow()}}
    )

    return {
        "balance": balance,
        "symbol": symbol,
        "total": balance,
        "available": balance,
        "pending": "0.00000000",
    }


async def get_transactions(user_id: str, wallet_id: str, limit: int = 20, offset: int = 0) -> dict:
    """Get transaction history for a wallet"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    wallet = await db.wallets.find_one({"_id": ObjectId(wallet_id), "user_id": user_id})
    if not wallet:
        raise ValueError("Wallet not found")

    # Fetch from local DB (populated when user sends transactions)
    cursor = db.transactions.find(
        {"wallet_id": wallet_id}
    ).sort("timestamp", -1).skip(offset).limit(limit)

    transactions = await cursor.to_list(length=limit)
    formatted = []
    for tx in transactions:
        formatted.append({
            "id": str(tx["_id"]),
            "hash": tx.get("hash", ""),
            "from": tx.get("from_address", ""),
            "to": tx.get("to_address", ""),
            "value": tx.get("value", "0"),
            "timestamp": tx["timestamp"].isoformat(),
            "status": tx.get("status", "PENDING"),
            "fee": tx.get("fee", "0"),
        })

    return {"transactions": formatted, "total": len(formatted)}


async def send_transaction(user_id: str, wallet_id: str, to_address: str,
                           amount: float, password: str, gas_price: Optional[float] = None) -> dict:
    """Send a cryptocurrency transaction"""
    from eth_account import Account
    from web3 import Web3

    db = get_database()
    if db is None:
        raise Exception("Database not available")

    wallet = await db.wallets.find_one({"_id": ObjectId(wallet_id), "user_id": user_id})
    if not wallet:
        raise ValueError("Wallet not found")

    rpc_url = BLOCKCHAIN_RPCS.get(wallet["blockchain"], settings.ETHEREUM_RPC)
    w3 = Web3(Web3.HTTPProvider(rpc_url))

    # Decrypt private key
    private_key = decrypt_private_key(wallet["encrypted_private_key"])
    account = Account.from_key(private_key)

    amount_wei = w3.to_wei(amount, "ether")
    nonce = w3.eth.get_transaction_count(account.address)
    gas_price_wei = w3.eth.gas_price if not gas_price else w3.to_wei(gas_price, "gwei")

    tx = {
        "nonce": nonce,
        "to": Web3.to_checksum_address(to_address),
        "value": amount_wei,
        "gas": 21000,
        "gasPrice": gas_price_wei,
        "chainId": w3.eth.chain_id,
    }

    signed = account.sign_transaction(tx)
    tx_hash = w3.eth.send_raw_transaction(signed.raw_transaction)
    tx_hash_hex = tx_hash.hex()

    # Store transaction in DB
    tx_doc = {
        "wallet_id": wallet_id,
        "user_id": user_id,
        "hash": tx_hash_hex,
        "from_address": account.address,
        "to_address": to_address,
        "value": str(amount),
        "status": "PENDING",
        "fee": str(w3.from_wei(21000 * gas_price_wei, "ether")),
        "timestamp": datetime.utcnow(),
    }
    result = await db.transactions.insert_one(tx_doc)

    return {
        "id": str(result.inserted_id),
        "hash": tx_hash_hex,
        "from": account.address,
        "to": to_address,
        "value": str(amount),
        "status": "PENDING",
        "fee": tx_doc["fee"],
        "timestamp": tx_doc["timestamp"].isoformat(),
    }


async def delete_wallet(user_id: str, wallet_id: str) -> dict:
    """Delete a wallet"""
    db = get_database()
    if db is None:
        raise Exception("Database not available")

    result = await db.wallets.delete_one({"_id": ObjectId(wallet_id), "user_id": user_id})
    if result.deleted_count == 0:
        raise ValueError("Wallet not found")

    return {"message": "Wallet deleted successfully"}
