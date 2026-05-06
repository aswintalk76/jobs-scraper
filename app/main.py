"""FastAPI application entrypoint."""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database import Base, engine
from app.routes.jobs import router as jobs_router
from app.utils.logger import logger

# Import model modules so SQLAlchemy can register tables before create_all.
from app.models.job import Job  # noqa: F401

settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Initialize DB schema and startup tasks."""
    Base.metadata.create_all(bind=engine)
    logger.info("Database schema ensured.")
    yield
    logger.info("Application shutdown complete.")


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(jobs_router)


@app.get("/health", tags=["Health"])
async def health_check():
    """Simple health endpoint."""
    return {"status": "ok", "service": settings.APP_NAME, "version": settings.APP_VERSION}
