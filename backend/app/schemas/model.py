from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from uuid import UUID
from datetime import datetime
from enum import Enum

class ModelProvider(str, Enum):
    VERTEX = "VERTEX"
    STELLAR = "Stellar"
    CUSTOM = "CUSTOM"


class ModelBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    provider: ModelProvider = ModelProvider.STELLAR
    project_id: UUID
    config: Optional[Dict[str, Any]] = None
    is_custom: bool = False
    api_key: Optional[str] = None
    end_point: Optional[str] = None


class ModelCreate(ModelBase):
    pass

class ModelUpdate(BaseModel):
    name: Optional[str] = None
    config: Optional[Dict[str, Any]] = None
    api_key: Optional[str] = None

class ModelInDBBase(ModelBase):
    id: UUID
    owner_id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class Model(ModelInDBBase):
    pass

class ModelInDB(ModelInDBBase):
    pass
