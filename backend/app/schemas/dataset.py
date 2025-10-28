from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from enum import Enum

class DatasetStatus(str, Enum):
    PROCESSING = "processing"
    READY = "ready"
    ERROR = "error"
    UPDATING_RESULTS = "updating_results"

class DatasetBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None

class DatasetCreate(DatasetBase):
    pass

class DatasetUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class DatasetInDBBase(DatasetBase):
    id: UUID
    project_id: UUID
    original_file_path: str
    processed_file_path: Optional[str] = None
    file_type: str
    file_size: int
    original_columns: Optional[List[str]] = None
    processed_columns: Optional[List[str]] = None
    row_count: int
    has_evaluation_results: bool = False
    last_evaluation_update: Optional[datetime] = None
    status: DatasetStatus = DatasetStatus.PROCESSING
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class Dataset(DatasetInDBBase):
    pass

class DatasetInDB(DatasetInDBBase):
    pass
