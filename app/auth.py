import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import InvalidTokenError

from app.config import get_settings
from app.db.supabase_client import get_supabase_anon

security = HTTPBearer()


def _user_id_from_jwt(token: str) -> str:
    settings = get_settings()
    if not settings.supabase_jwt_secret:
        raise ValueError("JWT secret not configured")

    payload = jwt.decode(
        token,
        settings.supabase_jwt_secret,
        algorithms=["HS256"],
        audience="authenticated",
    )
    return payload["sub"]


async def get_current_user_id(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> str:
    token = credentials.credentials

    if get_settings().supabase_jwt_secret:
        try:
            return _user_id_from_jwt(token)
        except InvalidTokenError:
            pass  # fall back to Supabase auth API (e.g. new JWT signing keys)

    try:
        response = get_supabase_anon().auth.get_user(jwt=token)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token. Sign out and sign in again.",
        ) from exc

    if not response or not response.user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token. Sign out and sign in again.",
        )

    return response.user.id
