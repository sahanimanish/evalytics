from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import datetime
from enum import Enum

class ProjectMemberRole(str, Enum):
    VIEWER = "viewer"
    EDITOR = "editor"
    ADMIN = "admin"

class ProjectMemberBase(BaseModel):
    project_id: UUID
    user_id: UUID
    role: ProjectMemberRole

class ProjectMemberCreate(ProjectMemberBase):
    added_by: UUID

class ProjectMemberUpdate(BaseModel):
    role: ProjectMemberRole

class ProjectMemberInDBBase(ProjectMemberBase):
    id: int
    added_at: datetime
    added_by: UUID

    class Config:
        from_attributes = True

class ProjectMember(ProjectMemberInDBBase):
    email: Optional[str] = None
    full_name: Optional[str] = None

class AddProjectMemberRequest(BaseModel):
    email: str
    role: ProjectMemberRole

class UpdateProjectMemberRequest(BaseModel):
    role: ProjectMemberRole
