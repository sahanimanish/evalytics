"""
Service layer for model operations
"""
from typing import List
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status

from app.services import project_member_service
from app.models.model import Model
from app.schemas.model import Model as ModelSchema
from app.schemas.model import ModelCreate, ModelUpdate

async def get_models_by_owner(
    db: AsyncSession,
    owner_id: UUID
) -> List[Model]:
    """
    Get all models for an owner.
    
    Args:
        db: Database session
        owner_id: Owner's UUID
    
    Returns:
        List of models
    """
    result = await db.execute(
        select(Model).where(Model.owner_id == owner_id).order_by(Model.created_at.desc())
    )
    return result.scalars().all()

async def create_model(
    db: AsyncSession,
    model_create: ModelCreate,
    owner_id: UUID
) -> Model:
    """
    Create a new model.
    
    Args:
        db: Database session
        model_create: Model creation schema
        owner_id: Owner's UUID
        
    Returns:
        The created model
    """
    model = Model(
        **model_create.model_dump(),
        owner_id=owner_id
    )
    db.add(model)
    await db.commit()
    await db.refresh(model)
    return model

async def get_model(
    db: AsyncSession,
    model_id: UUID,
) -> Model:
    """
    Get a single model by ID.
    
    Args:
        db: Database session
        model_id: Model UUID
        owner_id: Owner's UUID
        
    Returns:
        The model
        
    Raises:
        HTTPException: If model not found or user is not the owner
    """
    result = await db.execute(select(Model).where(Model.id == model_id))
    model = result.scalar_one_or_none()
    
    if not model:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Model not found")

    # if model.owner_id != owner_id:
    #     raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="You are not the owner of this model")
        
    return model

async def get_model_by_project(
    db: AsyncSession,
    project_id: UUID,
    current_user_id: UUID
) :
    """
    Get a single model by ID, ensuring it belongs to the project and the user has access.

    Args:
        db: Database session
        project_id: Project UUID
        current_user_id: Current user's UUID

    Returns:
        The models

    Raises:
        HTTPException: If model not found or user doesn't have access.
    """
    if not await project_member_service.can_access_project(db, project_id, current_user_id, required_role='viewer'):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have access to this project."
        )

    result = await db.execute(select(Model).where( Model.project_id == project_id))
    models = result.scalars().all()
    # print(list(model)[0][0].__dict__)
    if not models:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Model not found in this project.")
    return models

async def update_model(
    db: AsyncSession,
    model_id: UUID,
    model_update: ModelUpdate,
) -> ModelSchema:
    """
    Update a model.
    
    Args:
        db: Database session
        model_id: Model UUID
        model_update: Model update schema
        owner_id: Owner's UUID
        
    Returns:
        The updated model
        
    Raises:
        HTTPException: If model not found or user is not the owner
    """
    model = await get_model(db, model_id)
    
    update_data = model_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(model, key, value)
        
    await db.commit()
    await db.refresh(model)
    return model

async def delete_model(
    db: AsyncSession,
    model_id: UUID,
):
    """
    Delete a model.
    
    Args:
        db: Database session
        model_id: Model UUID
        owner_id: Owner's UUID
        
    Raises:
        HTTPException: If model not found or user is not the owner
    """
    model = await get_model(db, model_id)
    await db.delete(model)
    await db.commit()

async def get_model_providers():

    providers = [
                    { 
                    "id": "Stellar", 
                    "name": "Stellar", 
                    "icon": "🤖",
                    "defaultEndpoint": "https://api.openai.com/v1/chat/completions",
                    "configured": True
                    },
                    { 
                    "id": "VERTEX", 
                    "name": "VERTEX", 
                    "icon": "🧠",
                    "defaultEndpoint": "https://api.anthropic.com/v1/messages",
                    "configured": False
                    }
                ]
    return providers