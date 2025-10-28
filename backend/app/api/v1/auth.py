from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from jose import jwt, JWTError
from datetime import datetime, timedelta

from app.database import get_db
from app.services.auth_service import (
    authenticate_user,
    hash_password,
    create_user,
)

from config import settings
SECRET_KEY = settings.SECRET_KEY
ALGORITHM = settings.ALGORITHM
ACCESS_TOKEN_EXPIRE_MINUTES = settings.ACCESS_TOKEN_EXPIRE_MINUTES



router = APIRouter(prefix="/auth", tags=["auth"])

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("sub")
        if email is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials"
            )
        return email
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Could not validate credentials"
        )


class LoginRequest(BaseModel):
    email: str
    password: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    full_name: str


@router.post("/login", response_model=LoginResponse)
async def login(data: LoginRequest, session: AsyncSession = Depends(get_db)):
    user = await authenticate_user(session, data.email, data.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode = {"sub": user.email, "exp": expire}
    token = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return LoginResponse(access_token=token, full_name=user.full_name)


# Example protected endpoint
@router.get("/me")
async def get_me(current_user: str = Depends(get_current_user)):
    return {"user": current_user}


class SignupRequest(BaseModel):
    email: str
    password: str
    full_name: str


class SignupResponse(BaseModel):
    email: str
    full_name: str
    msg: str


@router.post("/signup", response_model=SignupResponse)
async def signup(
    data: SignupRequest, session: AsyncSession = Depends(get_db)
):
    user = await create_user(
        session, data.email, data.password, data.full_name
    )
    return SignupResponse(
        email=user.email, full_name=user.full_name, msg="User registered successfully."
    )
