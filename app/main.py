from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse, Response
from pydantic import ValidationError

from app.config import get_settings
from app.db.supabase_client import get_supabase_admin, get_supabase_anon
from app.routers import blogs, meals, profile, recommendations


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Clear cached settings/clients so .env changes and migrations apply after restart."""
    get_settings.cache_clear()
    get_supabase_admin.cache_clear()
    get_supabase_anon.cache_clear()
    yield



def _cors_origins() -> list[str]:
    try:
        return get_settings().cors_origin_list
    except ValidationError:
        return ["http://127.0.0.1:8000", "http://localhost:5173", "http://localhost:5174"]


app = FastAPI(
    title="My Daktari",
    description="Calorie tracking with food photos, blogs, and meal recommendations.",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(profile.router, prefix="/api")
app.include_router(meals.router, prefix="/api")
app.include_router(blogs.router, prefix="/api")
app.include_router(recommendations.router, prefix="/api")


@app.get("/", include_in_schema=False)
async def root():
    return RedirectResponse(url="/docs")


@app.get("/favicon.ico", include_in_schema=False)
async def favicon():
    return Response(status_code=204)


@app.get("/health")
async def health():
    settings = get_settings()
    route_paths = {
        getattr(r, "path", "")
        for r in app.routes
        if hasattr(r, "path")
    }
    return {
        "status": "ok",
        "calorie_estimation": bool(settings.groq_api_key),
        "features": {
            "estimate_from_description": "/api/meals/estimate-from-description" in route_paths,
        },
    }
