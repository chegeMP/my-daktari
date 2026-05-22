from fastapi import APIRouter, Depends

from app.auth import get_current_user_id
from app.db.helpers import first_row
from app.db.supabase_client import get_supabase_for_user
from app.schemas import ProfileResponse, ProfileUpdate
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

router = APIRouter(prefix="/profile", tags=["profile"])
security = HTTPBearer()


@router.get("", response_model=ProfileResponse)
async def get_profile(
    user_id: str = Depends(get_current_user_id),
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    db = get_supabase_for_user(credentials.credentials)
    result = db.table("profiles").select("*").eq("id", user_id).single().execute()
    return result.data


@router.patch("", response_model=ProfileResponse)
async def update_profile(
    body: ProfileUpdate,
    user_id: str = Depends(get_current_user_id),
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    db = get_supabase_for_user(credentials.credentials)
    payload = body.model_dump(exclude_none=True)
    if not payload:
        result = db.table("profiles").select("*").eq("id", user_id).single().execute()
        return result.data

    result = db.table("profiles").update(payload).eq("id", user_id).select("*").execute()
    return first_row(result, detail="Profile not found")
