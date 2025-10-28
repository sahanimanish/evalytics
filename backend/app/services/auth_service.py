from passlib.context import CryptContext
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.schemas.user import User as UserModel

# Use Argon2 for password hashing (supports long passwords)
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")

# Hash a password for storing
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

# Verify a password against its hash
def verify_password(password: str, hashed: str) -> bool:
    return pwd_context.verify(password, hashed)

async def get_user_by_email(session: AsyncSession, email: str) -> Optional[UserModel]:
    result = await session.execute(select(UserModel).where(UserModel.email == email))
    return result.scalars().first()

async def create_user(session: AsyncSession, email: str, password: str, full_name: str) -> UserModel:
    hashed = hash_password(password)
    user = UserModel(email=email, full_name=full_name, hashed_password=hashed)
    session.add(user)
    await session.commit()
    await session.refresh(user)
    return user

async def authenticate_user(session: AsyncSession, email: str, password: str) -> Optional[UserModel]:
    user = await get_user_by_email(session, email)
    if user and verify_password(password, user.hashed_password):
        return user
    return None
