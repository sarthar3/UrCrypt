"""
Crypto Utilities - Wallet key encryption/decryption using Fernet
"""
import base64
import os
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

from app.config import settings


def _get_fernet() -> Fernet:
    """Create a Fernet instance from the configured encryption key"""
    key_bytes = settings.ENCRYPTION_KEY.encode()
    # Derive a proper 32-byte key using PBKDF2
    salt = b"ur_crypt_salt_v1"  # static salt is acceptable for symmetric encryption
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt,
        iterations=100_000,
    )
    derived_key = kdf.derive(key_bytes)
    fernet_key = base64.urlsafe_b64encode(derived_key)
    return Fernet(fernet_key)


def encrypt_data(plaintext: str) -> str:
    """Encrypt a string value"""
    f = _get_fernet()
    encrypted = f.encrypt(plaintext.encode())
    return encrypted.decode()


def decrypt_data(ciphertext: str) -> str:
    """Decrypt an encrypted string value"""
    f = _get_fernet()
    decrypted = f.decrypt(ciphertext.encode())
    return decrypted.decode()


def encrypt_private_key(private_key: str) -> str:
    """Encrypt a wallet private key for storage"""
    return encrypt_data(private_key)


def decrypt_private_key(encrypted_key: str) -> str:
    """Decrypt a stored wallet private key"""
    return decrypt_data(encrypted_key)


def encrypt_mnemonic(mnemonic: str) -> str:
    """Encrypt a wallet mnemonic phrase for storage"""
    return encrypt_data(mnemonic)


def decrypt_mnemonic(encrypted_mnemonic: str) -> str:
    """Decrypt a stored wallet mnemonic phrase"""
    return decrypt_data(encrypted_mnemonic)
