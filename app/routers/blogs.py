from fastapi import APIRouter, HTTPException, status

from app.db.supabase_client import get_supabase_admin
from app.schemas import BlogPostListItem, BlogPostResponse

router = APIRouter(prefix="/blogs", tags=["blogs"])


def _read_minutes(content: str) -> int:
    words = len(content.split())
    return max(1, round(words / 200))


@router.get("", response_model=list[BlogPostListItem])
async def list_blog_posts():
    db = get_supabase_admin()
    result = (
        db.table("blog_posts")
        .select(
            "id, title, slug, excerpt, cover_image_url, published_at, created_at, content"
        )
        .not_.is_("published_at", "null")
        .order("published_at", desc=True)
        .execute()
    )
    items: list[dict] = []
    for row in result.data or []:
        content = row.pop("content", "") or ""
        items.append({**row, "read_minutes": _read_minutes(content)})
    return items


@router.get("/{slug}", response_model=BlogPostResponse)
async def get_blog_post(slug: str):
    db = get_supabase_admin()
    result = (
        db.table("blog_posts")
        .select("*")
        .eq("slug", slug)
        .not_.is_("published_at", "null")
        .maybe_single()
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")
    return result.data
