from sqlalchemy import Column, Integer, String, DateTime, Text
from datetime import datetime
from app.services.carelink_store import Base

class FieldVisitRecord(Base):
    __tablename__ = "carelink_field_visit_records"

    id = Column(Integer, primary_key=True)
    center_id = Column(Integer, nullable=False, index=True)
    visit_id = Column(Integer, nullable=False, index=True)
    nurse_id = Column(Integer, nullable=False)
    patient_id = Column(Integer, nullable=False)
    record_type = Column(String(50), nullable=False)
    content = Column(Text, nullable=False)
    observations = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)


class VisitEvidence(Base):
    __tablename__ = "carelink_visit_evidence"

    id = Column(Integer, primary_key=True)
    center_id = Column(Integer, nullable=False, index=True)
    visit_id = Column(Integer, nullable=False, index=True)
    file_key = Column(String(500), nullable=False)
    file_hash = Column(String(64), nullable=False)
    evidence_type = Column(String(40), default="photo")
    created_at = Column(DateTime, default=datetime.utcnow)


class VisitSignature(Base):
    __tablename__ = "carelink_visit_signatures"

    id = Column(Integer, primary_key=True)
    center_id = Column(Integer, nullable=False, index=True)
    visit_id = Column(Integer, nullable=False, index=True)
    signer_name = Column(String(100), nullable=False)
    signer_role = Column(String(40), nullable=False)
    signature_key = Column(String(500), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class FieldNotification(Base):
    __tablename__ = "carelink_field_notifications"

    id = Column(Integer, primary_key=True)
    center_id = Column(Integer, nullable=False, index=True)
    recipient_id = Column(Integer, nullable=True)
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    category = Column(String(50), default="visit")
    status = Column(String(30), default="unread")
    created_at = Column(DateTime, default=datetime.utcnow)
