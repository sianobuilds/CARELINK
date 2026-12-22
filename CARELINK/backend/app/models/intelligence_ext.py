from sqlalchemy import Column, Integer, String, DateTime, Float, Text
from datetime import datetime
from app.services.carelink_store import Base

class MatchingAnalysis(Base):
    __tablename__ = "carelink_matching_analyses"

    id = Column(Integer, primary_key=True)
    center_id = Column(Integer, nullable=False, index=True)
    patient_id = Column(Integer, nullable=False)
    nurse_id = Column(Integer, nullable=False)
    total_score = Column(Float, default=0)
    specialty_score = Column(Float, default=0)
    location_score = Column(Float, default=0)
    experience_score = Column(Float, default=0)
    availability_score = Column(Float, default=0)
    explanation = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)


class OperationsAlert(Base):
    __tablename__ = "carelink_operations_alerts"

    id = Column(Integer, primary_key=True)
    center_id = Column(Integer, nullable=False, index=True)
    visit_id = Column(Integer, nullable=False)
    alert_type = Column(String(50), nullable=False)
    severity = Column(String(20), default="warning")
    message = Column(Text, nullable=False)
    status = Column(String(20), default="open")
    created_at = Column(DateTime, default=datetime.utcnow)
