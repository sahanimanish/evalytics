"""
API routes for project management
"""
from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.core.auth import get_current_user
from app.schemas.user import User
from app.schemas.project import Project, ProjectCreate, ProjectDetails
from app.services import project_service

router = APIRouter()

@router.get(
    "/", 
    response_model=List[Project],
    summary="Get all projects for the current user",
    description="Retrieves a list of all projects the current user is a member of."
)
async def get_projects(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return await project_service.get_projects_by_member(db=db, user_id=current_user.id)

@router.get(
    "/{project_id}/details",
    response_model=ProjectDetails,
    summary="Get project details",
    description="Get comprehensive details for a single project, including its datasets and evaluations. Requires at least viewer access."
)
async def get_project_details(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return await project_service.get_project_details(db, project_id, current_user.id)

@router.post(
    "/create", 
    response_model=Project,
    status_code=201,
    summary="Create a new project",
    description="Creates a new project and assigns the current user as the owner."
)
async def create_project(
    project_create: ProjectCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return await project_service.create_project(db=db, project_create=project_create, creator_id=current_user.id)
