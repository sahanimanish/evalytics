from fastapi import APIRouter
from app.services import result_service
from app.core.evaluation_engine import run_evaluation_sync  
from app.database import get_db
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import Depends

from app.schemas.user import User
from app.core.auth import get_current_user

router = APIRouter()


@router.get("/{evaluation_id}/detailed")
async def get_detailed_results(evaluation_id: str,
                                db: AsyncSession = Depends(get_db),
                                current_user: User = Depends(get_current_user)):
    print(evaluation_id)
    return await result_service.get_detailed_results(db, evaluation_id, current_user_id=current_user.id) 



@router.get("/{evaluation_id}/summary")
async def get_results_summary(evaluation_id: str, 
                              db: AsyncSession = Depends(get_db),
                            current_user: User = Depends(get_current_user)):
    return await result_service.get_results_summary(db, evaluation_id, current_user_id=current_user.id)


@router.get("/{evaluation_id}/detailed/paginated")
async def get_detailed_results_paginated(evaluation_id: str,
                                skip: int = 0,
                                limit: int = 100,
                                db: AsyncSession = Depends(get_db),
                                current_user: User = Depends(get_current_user)):
    return await result_service.get_detailed_results(db, evaluation_id, current_user_id=current_user.id, skip=skip, limit=limit)    