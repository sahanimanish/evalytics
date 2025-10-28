"""
Pydantic schemas for Project
"""
from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from uuid import UUID
from datetime import datetime

from app.schemas.dataset import Dataset
from app.schemas.evaluation import Evaluation


class ProjectBase(BaseModel):
    name: str
    description: Optional[str] = None
    tags: Optional[List[str]] = []


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(ProjectBase):
    name: Optional[str] = None


class Project(ProjectBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    #owner_id: UUID
    status: str
    created_at: datetime
    updated_at: datetime

    # For stats
    dataset_count: Optional[int] = None
    evaluation_count: Optional[int] = None
    #avg_score: Optional[float] = None


class ProjectDetailsDataset(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    description: Optional[str] = None
    row_count: int
    created_at: datetime
    file_type: str
    status: str


class ProjectDetailsEvaluation(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    status: str
    created_at: datetime
    progress: Optional[int] = None
    # These will be populated from related models
    model_name: Optional[str] = None
    dataset_name: Optional[str] = None
    metrics : List[str] = []


class ProjectDetails(Project):
    datasets: List[ProjectDetailsDataset] = []
    evaluations: List[ProjectDetailsEvaluation] = []
    member_count: int = 0

