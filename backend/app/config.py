"""Configuration settings (stub)"""
from pydantic_settings import BaseSettings


# class Settings(BaseSettings):
#     DATABASE_URL: str = "sqlite+aiosqlite:///./test.db"
#     SECRET_KEY: str = "changeme"
#     ACCESS_TOKEN_EXPIRE_MINUTES: int = 30


# settings = Settings()
# from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    # Database
    #DATABASE_URL: str = "sqlite+aiosqlite:///./test.db"
    DATABASE_URL: str = "postgresql+asyncpg://postgres:test@localhost:5432/evalytics"
    TEST_DATABASE_URL: str = "sqlite+aiosqlite:///./test_test.db"
    
    # Security
    SECRET_KEY: str = "changeme"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # Redis
    REDIS_URL: str = "redis://localhost:6379"
    
    # LLM APIs
    OPENAI_API_KEY: str = 'Test'
    ANTHROPIC_API_KEY: str = 'Test'
    
    # File handling
    UPLOAD_DIR: str = "uploads"
    MAX_FILE_SIZE: int = 100 * 1024 * 1024  # 100MB
    
    # CORS
    ALLOWED_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:5173", "http://localhost:8080"]
    ALLOWED_HOSTS: List[str] = ["*"]
    
    class Config:
        env_file = ".env"

settings = Settings()