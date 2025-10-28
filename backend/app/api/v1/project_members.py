"""
API routes for project member management
"""
from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.api.v1.auth import get_current_user
from app.schemas.user import User
from app.schemas.project_member import (
    ProjectMember,
    AddProjectMemberRequest,
    UpdateProjectMemberRequest
)
from app.services import project_member_service
router = APIRouter()


@router.get(
    "/{project_id}/members",
    response_model=List[ProjectMember],
    summary="Get project members",
    description="Get all members of a project. Requires at least viewer access to the project."
)
async def get_project_members(
    project_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Get all members of a project with their details.
    
    **Authorization**: User must be a project member or owner
    
    **Returns**: List of project members with user details
    """
    return await project_member_service.get_project_members(
        db=db,
        project_id=project_id,
        current_user_id=current_user.id
    )


@router.post(
    "/{project_id}/members",
    response_model=ProjectMember,
    status_code=status.HTTP_201_CREATED,
    summary="Add project member",
    description="Add a new member to a project by email. Requires admin or owner permissions."
)
async def add_project_member(
    project_id: UUID,
    member_request: AddProjectMemberRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Add a new member to a project.
    
    **Authorization**: User must be project owner or admin
    
    **Request Body**:
    - email: Email address of user to add
    - role: Role to assign (viewer, editor, or admin)
    
    **Returns**: Created project member with user details
    
    **Validations**:
    - Email must exist in the users table
    - User cannot be added twice to the same project
    - Only valid roles: viewer, editor, admin
    """
    return await project_member_service.add_project_member(
        db=db,
        project_id=project_id,
        member_request=member_request,
        added_by=current_user.id
    )


@router.patch(
    "/{project_id}/members/{member_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Update member role",
    description="Update a project member's role. Requires admin or owner permissions."
)
async def update_member_role(
    project_id: UUID,
    member_id: UUID,
    role_update: UpdateProjectMemberRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Update a project member's role.
    
    **Authorization**: User must be project owner or admin
    
    **Request Body**:
    - role: New role (viewer, editor, or admin)
    
    **Returns**: 204 No Content on success
    """
    await project_member_service.update_member_role(
        db=db,
        project_id=project_id,
        member_id=member_id,
        role_update=role_update,
        current_user_id=current_user.id
    )


@router.delete(
    "/{project_id}/members/{member_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Remove project member",
    description="Remove a member from a project. Requires admin or owner permissions."
)
async def remove_project_member(
    project_id: UUID,
    member_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Remove a member from a project.
    
    **Authorization**: User must be project owner or admin
    
    **Returns**: 204 No Content on success
    
    **Note**: Cannot remove the project owner
    """
    await project_member_service.remove_project_member(
        db=db,
        project_id=project_id,
        member_id=member_id,
        current_user_id=current_user.id
    )
