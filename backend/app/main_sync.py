import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import uvicorn

from app.api.v1 import  datasets, evaluations, models, results, auth,projects
from app.config import settings
from app.database import engine, Base

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all,)
    yield
    # Shutdown
    await engine.dispose()

app = FastAPI(
    title="ClarityEval API - Sync Mode",
    description="LLM Evaluation Platform API - Sync Mode",
    version="1.0.0",
    lifespan=lifespan
)

# Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],#settings.ALLOWED_ORIGINS,
    # allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/v1/auth", tags=["auth"])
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
        "app.main_sync:app",
        host="0.0.0.0",
        port=8001, # Run on a different port to avoid conflicts
        reload=True
    )
