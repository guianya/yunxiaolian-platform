"""FastAPI application entrypoint."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .db import Base, engine, SessionLocal
from .routers import admin, assets, auth, demands, entry, match, matching, notifications, resources, stats

app = FastAPI(title="云校联 API", version="1.0.0", docs_url="/api/docs", openapi_url="/api/openapi.json")

settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.cors_origins.split(",") if o.strip()] or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(demands.router, prefix="/api")
app.include_router(match.router, prefix="/api")
app.include_router(matching.router, prefix="/api")
app.include_router(entry.router, prefix="/api")
app.include_router(resources.router, prefix="/api")
app.include_router(assets.router, prefix="/api")
app.include_router(admin.router, prefix="/api")
app.include_router(notifications.router, prefix="/api")
app.include_router(stats.router, prefix="/api")


@app.on_event("startup")
def startup() -> None:
    Base.metadata.create_all(engine)
    if settings.seed_demo_data:
        from .seed import seed_if_empty

        with SessionLocal() as db:
            seed_if_empty(db)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "yunxiaolian-api"}
