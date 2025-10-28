"""
API routes for model management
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
from app.schemas.model import Model, ModelCreate, ModelUpdate
# from app.models.model import Model as ModelModel
from app.services import model_service

router = APIRouter()

@router.get(
    "/projects/{project_id}/models",
    response_model=List[Model],
    summary="Get project models",
    description="Get all models for a project. Requires at least viewer access to the project."
)
async def get_models(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return await model_service.get_model_by_project(
        db=db,
        project_id=project_id,
        current_user_id=current_user.id
    )

@router.post(
    "/projects/{project_id}/create",
    response_model=Model,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new model",
    description="Create a new model within a project. Requires editor or owner permissions."
)
async def create_model(
    project_id: UUID,
    model_create: ModelCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if project_id != model_create.project_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Project ID in path does not match project ID in request body."
        )
    print("model_create : ", model_create)
    return await model_service.create_model(
        db=db,
        model_create=model_create,
        # project_id=project_id,
        owner_id=current_user.id
    )

@router.get(
    "/projects/{project_id}/models/{model_id}",
    response_model=Model,
    summary="Get a single model",
    description="Get details for a single model within a project. Requires at least viewer access."
)
async def get_model(
    project_id: UUID,
    model_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return await model_service.get_model(
        db=db,
        model_id=model_id,
        project_id=project_id,
    )

@router.put(
    "/projects/{project_id}/models/{model_id}",
    response_model=Model,
    summary="Update a model",
    description="Update a model. Requires editor or owner permissions."
)
async def update_model(
    project_id: UUID,
    model_id: UUID,
    model_update: ModelUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # current_user = await get_user_by_email(db, email=current_user)
    return await model_service.update_model(
        db=db,
        model_id=model_id,
        project_id=project_id,
        model_update=model_update
    )

@router.delete(
    "/projects/{project_id}/models/{model_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a model",
    description="Delete a model. Requires editor or owner permissions."
)
async def delete_model(
    project_id: UUID,
    model_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    await model_service.delete_model(
        db=db,
        model_id=model_id,
    )


@router.get(
    "/providers",
    response_model=List[dict],
    summary="Get available model providers",
    description="Get a list of available model providers and their configuration status."
)
async def get_model_providers():
    return await model_service.get_model_providers()

