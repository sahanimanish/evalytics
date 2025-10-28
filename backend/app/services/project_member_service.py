"""
Service layer for project member operations
"""
from typing import List, Optional
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_
from sqlalchemy.orm import selectinload
from fastapi import HTTPException, status

from app.models.project_member import ProjectMember as ProjectMemberModel
#from app.models.user import User as UserModel
from app.schemas.project_member import AddProjectMemberRequest, UpdateProjectMemberRequest, ProjectMember as ProjectMemberSchema


async def can_access_project(
    db: AsyncSession,
    project_id: UUID,
    user_id: UUID,
    required_role: Optional[str] = None
) -> bool:
    """
    Check if user can access a project and optionally if they have required role.
    Returns True if user is owner or has required role/permissions.
    
    Args:
        db: Database session
        project_id: Project UUID
        user_id: User UUID
        required_role: Optional minimum role required ('viewer', 'editor', 'admin')
    
    Returns:
        bool: True if user has access, False otherwise
    """
    # Check project membership
    result = await db.execute(
        select(ProjectMemberModel).where(
            and_(
                ProjectMemberModel.project_id == project_id,
                ProjectMemberModel.user_id == user_id
            )
        )
    )
    member = result.scalar_one_or_none()
    
    if not member:
        return False
    
    if not required_role:
        return True
    
    # Check role hierarchy: admin > editor > viewer
    role_hierarchy = {'viewer': 1, 'editor': 2, 'admin': 3}
    return role_hierarchy.get(member.role, 0) >= role_hierarchy.get(required_role, 0)


async def is_admin_or_owner(
    db: AsyncSession,
    project_id: UUID,
    user_id: UUID
) -> bool:
    """
    Check if user is project owner or has admin role.
    
    Args:
        db: Database session
        project_id: Project UUID
        user_id: User UUID
    
    Returns:
        bool: True if user is owner or admin
    """
    # Check if user is admin member
    return await can_access_project(db, project_id, user_id, required_role='admin')


async def get_project_members(
    db: AsyncSession,
    project_id: UUID,
    current_user_id: UUID
) -> List[dict]:
    """
    Get all members of a project with their details.
    
    Args:
        db: Database session
        project_id: Project UUID
        current_user_id: Current user's UUID
    
    Returns:
        List of project members with user details
    
    Raises:
        HTTPException: If user doesn't have access to the project
    """
    # Check if user has access to project
    if not await can_access_project(db, project_id, current_user_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have access to this project"
        )
    
    # Get all project members with user details
    result = await db.execute(
        select(ProjectMemberModel)
        .options(selectinload(ProjectMemberModel.user))
        .where(ProjectMemberModel.project_id == project_id)
        .order_by(ProjectMemberModel.added_at.desc())
    )
    members = result.scalars().all()
    
    # Format response with user details
    members_list = []
    for member in members:
        members_list.append({
            "id": str(member.id),
            "project_id": str(member.project_id),
            "user_id": str(member.user_id),
            "email": member.user.email,
            "full_name": member.user.full_name or member.user.email,
            "role": member.role,
            "added_at": member.added_at.isoformat(),
            "added_by": str(member.added_by)
        })
    
    return members_list


async def add_project_member(
    db: AsyncSession,
    project_id: UUID,
    member_request: AddProjectMemberRequest,
    added_by: UUID
) -> dict:
    """
    Add a new member to a project by email.
    
    Args:
        db: Database session
        project_id: Project UUID
        member_request: Member details (email and role)
        added_by: UUID of user adding the member
    
    Returns:
        Created project member with user details
    
    Raises:
        HTTPException: If user not found, already a member, or permission denied
    """
    # Check if requesting user is admin or owner
    if not await is_admin_or_owner(db, project_id, added_by):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only project owners and admins can add members"
        )
    
    # Find user by email
    # result = await db.execute(
    #     select(UserModel).where(UserModel.email == member_request.email)
    # )
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with email {member_request.email} not found"
        )
    
    # Check if already a member
    result = await db.execute(
        select(ProjectMemberModel).where(
            and_(
                ProjectMemberModel.project_id == project_id,
                ProjectMemberModel.user_id == user.id
            )
        )
    )
    existing = result.scalar_one_or_none()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is already a member of this project"
        )
    
    # Create member record
    member = ProjectMemberModel(
        project_id=project_id,
        user_id=user.id,
        role=member_request.role,
        added_by=added_by
    )
    db.add(member)
    await db.commit()
    await db.refresh(member)
    
    # TODO: Send email notification to the new member
    
    return {
        "id": str(member.id),
        "project_id": str(member.project_id),
        "user_id": str(member.user_id),
        "email": user.email,
        "full_name": user.full_name or user.email,
        "role": member.role,
        "added_at": member.added_at.isoformat(),
        "added_by": str(member.added_by)
    }


async def update_member_role(
    db: AsyncSession,
    project_id: UUID,
    member_id: UUID,
    role_update: UpdateProjectMemberRequest,
    current_user_id: UUID
) -> None:
    """
    Update a project member's role.
    
    Args:
        db: Database session
        project_id: Project UUID
        member_id: Member UUID to update
        role_update: New role
        current_user_id: UUID of user making the update
    
    Raises:
        HTTPException: If member not found or permission denied
    """
    # Check if requesting user is admin or owner
    if not await is_admin_or_owner(db, project_id, current_user_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only project owners and admins can update member roles"
        )
    
    # Get member
    result = await db.execute(
        select(ProjectMemberModel).where(
            and_(
                ProjectMemberModel.id == member_id,
                ProjectMemberModel.project_id == project_id
            )
        )
    )
    member = result.scalar_one_or_none()
    
    if not member:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project member not found"
        )
    
    # Update role
    member.role = role_update.role
    await db.commit()


async def remove_project_member(
    db: AsyncSession,
    project_id: UUID,
    member_id: UUID,
    current_user_id: UUID
) -> None:
    """
    Remove a member from a project.
    
    Args:
        db: Database session
        project_id: Project UUID
        member_id: Member UUID to remove
        current_user_id: UUID of user making the removal
    
    Raises:
        HTTPException: If member not found, trying to remove owner, or permission denied
    """
    # Check if requesting user is admin or owner
    if not await is_admin_or_owner(db, project_id, current_user_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only project owners and admins can remove members"
        )
    
    # Get member
    result = await db.execute(
        select(ProjectMemberModel).where(
            and_(
                ProjectMemberModel.id == member_id,
                ProjectMemberModel.project_id == project_id
            )
        )
    )
    member = result.scalar_one_or_none()
    
    if not member:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project member not found"
        )
    
    # Delete member
    await db.delete(member)
    await db.commit()
