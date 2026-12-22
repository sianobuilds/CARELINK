import os
from datetime import datetime
from sqlalchemy import (
    create_engine, Column, Integer, String,
    DateTime, Text, Boolean, ForeignKey, Index
)
from sqlalchemy.orm import declarative_base, sessionmaker

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./carelink.db")

if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+psycopg://", 1)
elif DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg://", 1)

engine_options = {"pool_pre_ping": True}
if DATABASE_URL.startswith("sqlite"):
    engine_options["connect_args"] = {"check_same_thread": False}

engine = create_engine(DATABASE_URL, **engine_options)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
Base = declarative_base()


class PatientRecord(Base):
    __tablename__ = "carelink_patients"

    id = Column(Integer, primary_key=True, index=True)
    center_id = Column(Integer, nullable=False, index=True)
    name = Column(String(100), nullable=False)
    age = Column(Integer, nullable=True)
    care_level = Column(String(30), nullable=False)
    specialty = Column(String(100), nullable=False)
    area = Column(String(200), nullable=False)
    status = Column(String(30), default="신규 신청")
    created_at = Column(DateTime, default=datetime.utcnow)


class NurseRecord(Base):
    __tablename__ = "carelink_nurses"

    id = Column(Integer, primary_key=True, index=True)
    center_id = Column(Integer, nullable=False, index=True)
    name = Column(String(100), nullable=False)
    specialty = Column(String(100), nullable=False)
    experience = Column(Integer, default=0)
    area = Column(String(200), nullable=False)
    availability = Column(String(50), default="오전")
    workload = Column(Integer, default=0)
    verified = Column(Boolean, default=False)
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class VisitRecord(Base):
    __tablename__ = "carelink_visits"

    id = Column(Integer, primary_key=True, index=True)
    center_id = Column(Integer, nullable=False, index=True)
    patient_id = Column(Integer, nullable=False, index=True)
    nurse_id = Column(Integer, nullable=False, index=True)
    start_at = Column(DateTime, nullable=False)
    end_at = Column(DateTime, nullable=False)
    status = Column(String(30), default="scheduled")
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class AuditRecord(Base):
    __tablename__ = "carelink_audit_logs"

    id = Column(Integer, primary_key=True)
    center_id = Column(Integer, nullable=False, index=True)
    action = Column(String(100), nullable=False)
    entity_type = Column(String(50), nullable=False)
    entity_id = Column(String(100), nullable=True)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)




class CareRecord(Base):
    __tablename__ = "carelink_care_records"

    id = Column(Integer, primary_key=True)
    center_id = Column(Integer, nullable=False, index=True)
    patient_id = Column(Integer, nullable=False, index=True)
    nurse_id = Column(Integer, nullable=False, index=True)
    visit_id = Column(Integer, nullable=True)
    record_type = Column(String(80), nullable=False)
    content = Column(Text, nullable=False)
    observations = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class DocumentRecord(Base):
    __tablename__ = "carelink_documents"

    id = Column(Integer, primary_key=True)
    center_id = Column(Integer, nullable=False, index=True)
    patient_id = Column(Integer, nullable=True)
    nurse_id = Column(Integer, nullable=True)
    document_type = Column(String(100), nullable=False)
    title = Column(String(200), nullable=False)
    status = Column(String(40), default="pending")
    storage_key = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


Index(
    "ix_carelink_visit_nurse_time",
    VisitRecord.center_id,
    VisitRecord.nurse_id,
    VisitRecord.start_at,
    VisitRecord.end_at
)


def initialize_database():
    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
