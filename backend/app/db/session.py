from collections.abc import AsyncIterator
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.core.config import get_settings


def _build_engine_args(raw_url: str) -> tuple[str, dict[str, Any]]:
    """Normalizes PostgreSQL URLs (Neon/Supabase/Render) for SQLAlchemy asyncpg."""
    url = raw_url.strip()
    connect_args: dict[str, Any] = {}

    if url.startswith("postgres://"):
        url = "postgresql+asyncpg://" + url[len("postgres://") :]
    elif url.startswith("postgresql://") and not url.startswith("postgresql+asyncpg://"):
        url = "postgresql+asyncpg://" + url[len("postgresql://") :]

    if url.startswith("postgresql+asyncpg://"):
        parsed = urlparse(url)
        query_params = dict(parse_qsl(parsed.query, keep_blank_values=True))
        sslmode = query_params.pop("sslmode", "").lower()
        query_params.pop("channel_binding", None)
        if sslmode in {"require", "verify-ca", "verify-full"}:
            connect_args["ssl"] = "require"
        url = urlunparse(parsed._replace(query=urlencode(query_params)))

    return url, connect_args


_db_url, _connect_args = _build_engine_args(get_settings().database_url)
engine = create_async_engine(_db_url, pool_pre_ping=True, connect_args=_connect_args)
SessionLocal = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)


async def get_db() -> AsyncIterator[AsyncSession]:
    async with SessionLocal() as session:
        yield session
