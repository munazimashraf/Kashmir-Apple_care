import logging
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from sqlalchemy import text

from app.api import advisory, auth, diagnoses, logs, orchards, store, weather
from app.core.config import get_settings
from app.db.base import Base
from app.db.session import SessionLocal, engine

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
logger = logging.getLogger("applecare.api")
limiter = Limiter(key_func=get_remote_address, default_limits=["120/minute"])


@asynccontextmanager
async def lifespan(_: FastAPI):
    logger.info("Starting AppleCare Kashmir API")
    if get_settings().database_url.startswith("sqlite"):
        async with engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)
    # Ensure schema additions apply cleanly to existing databases
    try:
        async with engine.begin() as connection:
            if get_settings().database_url.startswith("sqlite"):
                cols_res = await connection.execute(text("PRAGMA table_info(store_products)"))
                col_names = {row[1] for row in cols_res.fetchall()}
                if col_names and "size_variants" not in col_names:
                    await connection.execute(text("ALTER TABLE store_products ADD COLUMN size_variants JSON"))
            else:
                await connection.execute(text("ALTER TABLE store_products ADD COLUMN IF NOT EXISTS size_variants JSON"))
                await connection.execute(text("ALTER TABLE store_products ALTER COLUMN image_url TYPE TEXT"))
    except Exception as exc:
        logger.warning("Schema migration check skipped/warned: %s", exc)
    if os.getenv("APPLECARE_SEED_DEMO_PRODUCTS") == "1":
        try:
            async with SessionLocal() as session:
                await store.seed_default_products(session)
        except Exception as exc:
            logger.warning("Could not auto-seed store products on startup: %s", exc)
    yield
    logger.info("Stopping AppleCare Kashmir API")


app = FastAPI(title=get_settings().app_name, version="1.0.0", lifespan=lifespan)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth.router, prefix="/api/v1")
app.include_router(diagnoses.router, prefix="/api/v1")
app.include_router(advisory.router, prefix="/api/v1")
app.include_router(orchards.router, prefix="/api/v1")
app.include_router(weather.router, prefix="/api/v1")
app.include_router(logs.router, prefix="/api/v1")
app.include_router(store.router, prefix="/api/v1")


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}
