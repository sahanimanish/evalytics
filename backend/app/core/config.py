# from pydantic_settings import BaseSettings
# import os

# class Settings(BaseSettings):
#     SECRET_KEY: str = os.environ.get("SECRET_KEY", "a_very_secret_key")
#     ALGORITHM: str = "HS256"
#     DATABASE_URL: str = os.environ.get("DATABASE_URL", "postgresql+asyncpg://user:password@localhost/clarity-eval")
#     ALLOWED_ORIGINS: list[str] = ["http://localhost:3000", "http://localhost:5173"]
#     ALLOWED_HOSTS: list[str] = ["localhost"]

#     class Config:
#         env_file = ".env"

# settings = Settings()
