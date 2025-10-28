"""
Service layer for dataset operations
"""
from typing import List
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status

from app.models.dataset import Dataset
from app.schemas.dataset import DatasetCreate
from app.services import project_member_service

async def get_datasets_by_project(
    db: AsyncSession,
    project_id: UUID,
    current_user_id: UUID
) -> List[Dataset]:
    """
    Get all datasets for a project.
    
    Args:
        db: Database session
        project_id: Project UUID
        current_user_id: Current user's UUID
    
    Returns:
        List of datasets
    
    Raises:
        HTTPException: If user doesn't have access to the project
    """
    if not await project_member_service.can_access_project(db, project_id, current_user_id, required_role='viewer'):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have access to this project"
        )
    
    result = await db.execute(
        select(Dataset).where(Dataset.project_id == project_id).order_by(Dataset.created_at.desc())
    )

    return result.scalars().all()

async def create_dataset(
    db: AsyncSession,
    project_id: UUID,
    dataset_create: DatasetCreate,
    file_path: str,
    file_type: str,
    file_size: int,
    row_count: int,
    original_columns: List[str],
    current_user_id: UUID
) -> Dataset:
    """
    Create a new dataset.
    
    Args:
        db: Database session
        project_id: Project UUID
        dataset_create: Dataset creation schema
        file_path: Path to the dataset file
        file_type: Mime type of the file
        file_size: Size of the file in bytes
        row_count: Number of rows in the dataset
        original_columns: List of columns in the dataset
        current_user_id: Current user's UUID
        
    Returns:
        The created dataset
        
    Raises:
        HTTPException: If user doesn't have editor access to the project
    """
    if not await project_member_service.can_access_project(db, project_id, current_user_id, required_role='editor'):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You need editor access to create a dataset"
        )

    dataset = Dataset(
        **dataset_create.model_dump(),
        project_id=project_id,
        original_file_path=file_path,
        file_type=file_type,
        file_size=file_size,
        row_count=row_count,
        original_columns=original_columns,
    )
    db.add(dataset)
    await db.commit()
    await db.refresh(dataset)
    return dataset

async def get_dataset(
    db: AsyncSession,
    dataset_id: UUID,
    current_user_id: UUID
) -> Dataset:
    """
    Get a single dataset by ID.
    
    Args:
        db: Database session
        dataset_id: Dataset UUID
        current_user_id: Current user's UUID
        
    Returns:
        The dataset
        
    Raises:
        HTTPException: If dataset not found or user doesn't have access
    """
    result = await db.execute(select(Dataset).where(Dataset.id == dataset_id))
    dataset = result.scalar_one_or_none()
    
    if not dataset:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dataset not found")

    if not await project_member_service.can_access_project(db, dataset.project_id, current_user_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have access to this dataset"
        )
        
    return dataset

async def download_dataset(
    db: AsyncSession,
    dataset_id: UUID,
    current_user_id: UUID,
    file_type: str = 'original'
) -> str:
    """
    Get the file path for a dataset for downloading.
    
    Args:
        db: Database session
        dataset_id: Dataset UUID
        current_user_id: Current user's UUID
        file_type: 'original' or 'processed'
        
    Returns:
        The file path
        
    Raises:
        HTTPException: If dataset not found or user doesn't have access
    """
    dataset = await get_dataset(db, dataset_id, current_user_id)
    
    if file_type == 'processed' and dataset.processed_file_path:
        return dataset.processed_file_path
    
    return dataset.original_file_path