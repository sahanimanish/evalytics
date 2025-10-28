"""
API routes for evaluation management
"""
from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
# from app.api.v1.auth import get_current_user
# from app.services.auth_service import get_user_by_email
from app.core.auth import get_current_user
from app.schemas.user import User
from app.schemas.evaluation import Evaluation,EvaluationCreate
# from app.schemas.result import  EvaluationSummary
from app.schemas.result import EvaluationResult , MetricSummary, EvaluationSummary
from app.services import evaluation_service, result_service

router = APIRouter()

@router.get(
    "/projects/{project_id}/evaluations",
    response_model=List[Evaluation],
    summary="Get project evaluations",
    description="Get all evaluations for a project. Requires at least viewer access to the project."
)
async def get_project_evaluations(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return await evaluation_service.get_evaluations_by_project(
        db=db,
        project_id=project_id,
        current_user_id=current_user.id
    )

@router.post(
    "/projects/{project_id}/evaluations",
    response_model=Evaluation,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new evaluation",
    description="Create a new evaluation for a project. Requires editor or owner permissions."
)
async def create_evaluation(
    project_id: UUID,
    evaluation_create: EvaluationCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    

    if project_id != evaluation_create.project_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Project ID in path does not match project ID in request body"
        )
    
    return await evaluation_service.create_evaluation(
        db=db,
        evaluation_create=evaluation_create,
        current_user_id=current_user.id
    )

@router.get(
    "/evaluations/{evaluation_id}",
    response_model=Evaluation,
    summary="Get a single evaluation",
    description="Get details for a single evaluation. Requires at least viewer access to the project."
)
async def get_evaluation(
    evaluation_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # current_user = await get_user_by_email(db, email=current_user)
    return await evaluation_service.get_evaluation(
        db=db,
        evaluation_id=evaluation_id,
        current_user_id=current_user.id
    )
#
@router.get(
    "/evaluations/{evaluation_id}/results",
    response_model=List[EvaluationResult], # Should be EvaluationResult schema
    summary="Get detailed evaluation results",
    description="Get paginated detailed results for a single evaluation. Requires at least viewer access to the project."
)
async def get_detailed_results(
    evaluation_id: UUID,
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    print("Evaluation ID in route:", evaluation_id)
    return await result_service.get_detailed_results(
        db=db,
        evaluation_id=evaluation_id,
        current_user_id=current_user.id,
        skip=skip,
        limit=limit
    )

@router.get(
    "/evaluations/{evaluation_id}/summary",
    response_model=EvaluationSummary,
    summary="Get evaluation results summary",
    description="Get a summary of results for a single evaluation. Requires at least viewer access to the project."
)
async def get_results_summary(
    evaluation_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # current_user = await get_user_by_email(db, email=current_user)
    return await result_service.get_results_summary(
        db=db, evaluation_id=evaluation_id, current_user_id=current_user.id
    )
