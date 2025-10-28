from datetime import datetime
from sqlalchemy import Column, DateTime, Integer, String, Text, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB , JSON
from sqlalchemy.orm import relationship
from app.database import Base
import uuid

class EvaluationResult(Base):
    __tablename__ = "evaluation_results"
 
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    evaluation_id = Column(UUID(as_uuid=True), ForeignKey("evaluations.id", ondelete="CASCADE"), nullable=False, index=True)
    row_index = Column(Integer, nullable=False)
    
    # Store the original dataset row data dynamically
    row_data = Column(JSON, nullable=False)
    
    # Specific columns for quick access and processing
    prompt = Column(Text, nullable=False)
    response = Column(Text, nullable=True)
    ground_truth = Column(Text, nullable=True)
    metric_scores = Column(JSON, nullable=False)
    # created_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    # updated_at = Column(DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow)
 
    # Relationship to the parent evaluation
    evaluation = relationship("Evaluation", back_populates="results")
