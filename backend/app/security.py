from datetime import datetime, timedelta, timezone
import jwt
from pwdlib import PasswordHash
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from .config import settings

password_hash = PasswordHash.recommended()
bearer = HTTPBearer(auto_error=False)

def verify_password(plain: str, hashed: str) -> bool:
    return password_hash.verify(plain, hashed)

def create_access_token(subject: str) -> str:
    now = datetime.now(timezone.utc)
    payload = {"sub": subject, "iss": settings.jwt_issuer, "iat": now,
               "exp": now + timedelta(minutes=settings.jwt_expire_minutes)}
    return jwt.encode(payload, settings.jwt_secret, algorithm="HS256")

def require_admin(credentials: HTTPAuthorizationCredentials = Depends(bearer)) -> str:
    if not credentials:
        raise HTTPException(status_code=401, detail="ورود مدیر لازم است")
    try:
        payload = jwt.decode(credentials.credentials, settings.jwt_secret,
                             algorithms=["HS256"], issuer=settings.jwt_issuer)
        if payload.get("sub") != settings.admin_email:
            raise ValueError("invalid subject")
        return payload["sub"]
    except Exception:
        raise HTTPException(status_code=401, detail="نشست نامعتبر یا منقضی شده است")
