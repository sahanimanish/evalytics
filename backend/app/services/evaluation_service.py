"""
Service layer for evaluation operations
"""
from typing import List
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from datetime import datetime

from app.models.evaluation import Evaluation # Evaluation model is already imported
from app.schemas.evaluation import EvaluationCreate
from app.services import project_member_service, dataset_service, model_service
from app.core.evaluation_engine import run_evaluation_sync

async def get_evaluations_by_project(
    db: AsyncSession,
    project_id: UUID,
    current_user_id: UUID
) -> List[Evaluation]:
    """
    Get all evaluations for a project.
    
    Args:
        db: Database session
        project_id: Project UUID
        current_user_id: Current user's UUID
    
    Returns:
        List of evaluations
    
    Raises:
        HTTPException: If user doesn't have access to the project
    """
    if not await project_member_service.can_access_project(db, project_id, current_user_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have access to this project"
        )
    
    result = await db.execute(
        select(Evaluation).where(Evaluation.project_id == project_id).order_by(Evaluation.created_at.desc())
    )
    return result.scalars().all()

async def validate_evaluation_creation(
    db: AsyncSession,
    evaluation_create: EvaluationCreate,
    current_user_id: UUID
):
    """
    Validate if an evaluation can be created.
    Checks for user permissions, and existence of dataset and model within the project.
    """

    # 1. Check if user has editor access to the project
    if not await project_member_service.can_access_project(db, evaluation_create.project_id, current_user_id, required_role='editor'):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You need editor access to create an evaluation in this project."
        )

    # 2. Check if the dataset exists and belongs to the project
    dataset = await dataset_service.get_dataset(db, evaluation_create.dataset_id, current_user_id)
    if dataset.project_id != evaluation_create.project_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Dataset does not belong to the specified project."
        )

    # 3. Check if the model exists and belongs to the project
    model = await model_service.get_model_by_project(db, evaluation_create.model_id, evaluation_create.project_id, current_user_id)
    if not model:
         raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Model does not belong to the specified project or you don't have access."
        )
    
    return dataset, model

async def create_evaluation(
    db: AsyncSession,
    evaluation_create: EvaluationCreate,
    current_user_id: UUID
) -> Evaluation:
    """
    Create a new evaluation, validate inputs, and run it in sync mode.
    
    Args:
        db: Database session
        evaluation_create: Evaluation creation schema
        current_user_id: Current user's UUID
    Returns:
        The created evaluation
    Raises:
        HTTPException: If validation fails.
    """
    # print("Validating evaluation creation...",evaluation_create.model_dump())

    # del evaluation_create.model_dump()['custom_code']
    dataset, model = await validate_evaluation_creation(db, evaluation_create, current_user_id)
    
    evaluation = Evaluation(**evaluation_create.model_dump(exclude={"custom_code"}))
    
    #db.add(evaluation)
    await db.flush()
    
    # Add the new evaluation to the session and commit it to the database.
    # This makes the instance "persistent" and generates its ID and default values.
    db.add(evaluation)
    await db.commit()
    await db.refresh(evaluation)
   
    # Run the evaluation in sync mode, it will flush changes but not commit
    await run_evaluation_sync(evaluation, dataset, model, db)
    await db.commit() # Commit all changes made by run_evaluation_sync
    await db.refresh(evaluation)
    

    return evaluation

async def get_evaluation(
    db: AsyncSession,
    evaluation_id: UUID,
    current_user_id: UUID
) -> Evaluation:
    """
    Get a single evaluation by ID.
    
    Args:
        db: Database session
        evaluation_id: Evaluation UUID
        current_user_id: Current user's UUID
        
    Returns:
        The evaluation
        
    Raises:
        HTTPException: If evaluation not found or user doesn't have access
    """
    result = await db.execute(select(Evaluation).where(Evaluation.id == evaluation_id))
    evaluation = result.scalar_one_or_none()
    
    if not evaluation:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evaluation not found")

    if not await project_member_service.can_access_project(db, evaluation.project_id, current_user_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have access to this evaluation"
        )
        
    return evaluation

async def update_evaluation_status(
    db: AsyncSession,
    evaluation_id: UUID,
    status: str,
    progress: int,
    error_message: str = None
):
    """
    Update the status and progress of an evaluation.
    """
    result = await db.execute(select(Evaluation).where(Evaluation.id == evaluation_id))
    evaluation = result.scalar_one_or_none()

    if not evaluation:
        # Log this, but don't raise HTTPException in a service called by worker
        print(f"Evaluation {evaluation_id} not found for status update.")
        return

    evaluation.status = status
    evaluation.progress = progress
    if error_message:
        evaluation.error_message = error_message
        evaluation.completed_at = datetime.utcnow() # Mark as completed (failed)
    
    if status == "completed" or status == "failed":
        evaluation.completed_at = datetime.utcnow()

    await db.commit()
    await db.refresh(evaluation)
