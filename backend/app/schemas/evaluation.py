from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from uuid import UUID
from datetime import datetime
from enum import Enum

class EvaluationStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"

class MetricConfig(BaseModel):
    name: str
    type: str
    parameters: Optional[Dict[str, Any]] = {'baseline':70,'target':90}
    code: Optional[str] = None

class EvaluationBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    project_id: UUID
    dataset_id: UUID
    model_id: UUID
    metrics: List[MetricConfig]
    prompt_template: Optional[str] = None
    custom_code: Optional[str] = None

class EvaluationCreate(EvaluationBase):
    pass

class EvaluationUpdate(BaseModel):
    name: Optional[str] = None
    status: Optional[EvaluationStatus] = None

class EvaluationInDBBase(EvaluationBase):
    id: UUID
    status: EvaluationStatus = EvaluationStatus.PENDING
    progress: float = 0.0
    error_message: Optional[str] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class Evaluation(EvaluationInDBBase):
    pass

class EvaluationInDB(EvaluationInDBBase):
    pass

