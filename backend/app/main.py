"""FastAPI application entrypoint (stub)."""
from fastapi import FastAPI

app = FastAPI(title="Evalytics  Backend")


@app.get("/health")
async def health():
    return {"status": "ok"}
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from contextlib import asynccontextmanager
import uvicorn

from app.api.v1 import projects, datasets, evaluations, models, results, auth, project_members
from app.core.config import settings
from app.database import engine
from app.schemas import Base

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    # Create database tables
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    # Shutdown
    await engine.dispose()

app = FastAPI(
    title="ClarityEval API",
    description="LLM Evaluation Platform API",
    version="1.0.0",
    lifespan=lifespan
)

# Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=settings.ALLOWED_HOSTS
)

# Include routers
app.include_router(auth.router, prefix="/api/v1/auth", tags=["auth"])
app.include_router(project_members.router, prefix="/api/v1/projects", tags=["Project Members"])
app.include_router(projects.router, prefix="/api/v1/projects", tags=["projects"])
app.include_router(datasets.router, prefix="/api/v1", tags=["datasets"])
app.include_router(evaluations.router, prefix="/api/v1", tags=["evaluations"])
app.include_router(models.router, prefix="/api/v1/models", tags=["models"])
app.include_router(results.router, prefix="/api/v1", tags=["results"])

@app.get("/api/v1/health")
async def health_check():
    return {"status": "healthy", "version": "1.0.0"}

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )