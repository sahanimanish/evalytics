"""
API routes for dataset management
"""
from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi.responses import FileResponse

from app.database import get_db
#from app.api.deps import get_current_user
# from app.api.v1.auth import get_current_user
# from app.services.auth_service import get_user_by_email
from app.core.auth import get_current_user
from app.schemas.user import User
from app.schemas.dataset import Dataset, DatasetCreate
from app.services import dataset_service
from app.utils.file_handler import save_upload_file, get_file_info

router = APIRouter()

@router.get(
    "/projects/{project_id}/datasets",
    response_model=List[Dataset],
    summary="Get project datasets",
    description="Get all datasets for a project. Requires at least viewer access to the project."
)
async def get_project_datasets(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return await dataset_service.get_datasets_by_project(
        db=db,
        project_id=project_id,
        current_user_id=current_user.id
    )

@router.post(
    "/projects/{project_id}/datasets",
    response_model=Dataset,
    status_code=status.HTTP_201_CREATED,
    summary="Upload a new dataset",
    description="Upload a new dataset to a project. Requires editor or owner permissions."
)
async def upload_dataset(
    project_id: UUID,
    name: str = Form(...),
    description: str = Form(...),
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    file_path = await save_upload_file(file)
    file_type = file.filename.split('.')[-1].lower()
    file_size = file.size
    row_count, original_columns = await get_file_info(file_path)
    print("File info - row_count:", row_count, "original_columns:", original_columns)
    print("File info - file_type:", file_type, "file_size:", file_size)
    dataset_create = DatasetCreate(name=name, description=description)
    return await dataset_service.create_dataset(
        db=db,
        project_id=project_id,
        dataset_create=dataset_create,
        file_path=file_path,
        file_type=file_type,
        file_size=file_size,
        row_count=row_count,
        original_columns=original_columns,
        current_user_id=current_user.id
    )

@router.get(
    "/datasets/{dataset_id}",
    response_model=Dataset,
    summary="Get a single dataset",
    description="Get details for a single dataset. Requires at least viewer access to the project."
)
async def get_dataset(
    dataset_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return await dataset_service.get_dataset(
        db=db,
        dataset_id=dataset_id,
        current_user_id=current_user.id
    )

@router.get(
    "/datasets/{dataset_id}/download",
    response_class=FileResponse,
    summary="Download a dataset file",
    description="Download the original or processed dataset file. Requires at least viewer access to the project."
)
async def download_dataset(
    dataset_id: UUID,
    type: str = 'original',
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    file_path = await dataset_service.download_dataset(
        db=db,
        dataset_id=dataset_id,
        current_user_id=current_user.id,
        file_type=type
    )
    return FileResponse(file_path)
