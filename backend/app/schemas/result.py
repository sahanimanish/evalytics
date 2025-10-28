from datetime import datetime
from pydantic import BaseModel
from typing import Dict, Any, List, Optional
from uuid import UUID

class EvaluationResult(BaseModel):
    id: UUID
    evaluation_id: UUID
    row_index: int
    prompt: str
    response: Optional[str]
    ground_truth: Optional[str]
    metric_scores: Dict[str, float]
    row_data: Dict[str, Any]
    # created_at: datetime
    # updated_at: datetime

    # class Config:
    #     from_attributes = True


class MetricSummary(BaseModel):
    metric_name: str
    metric_scores: List[float]  
    average_score: float
    min_score: float
    max_score: float
    std_deviation: float
    total_rows: int

class EvaluationSummary(BaseModel):
    id: UUID
    evaluation_id: UUID
    metrics: List[MetricSummary]
    overall_score: float
    total_rows: int
    completed_rows: int
    status: str
    name : str
    model_name : Optional[str]
    updated_at : datetime