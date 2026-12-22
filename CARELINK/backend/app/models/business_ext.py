from sqlalchemy import Column, Integer, String, DateTime, Text, Boolean, Float
from datetime import datetime
from app.services.carelink_store import Base


class Subscription(Base):
    __tablename__ = "carelink_subscriptions"

    id = Column(Integer, primary_key=True)
    center_id = Column(Integer, nullable=False, index=True)
    plan = Column(String(40), nullable=False)
    monthly_price = Column(Integer, default=0)
    status = Column(String(30), default="trial")
    started_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime, nullable=True)
    payment_status = Column(String(30), default="unpaid")


class NurseApplication(Base):
    __tablename__ = "carelink_nurse_applications"

    id = Column(Integer, primary_key=True)
    center_id = Column(Integer, nullable=False, index=True)
    nurse_name = Column(String(100), nullable=False)
    phone = Column(String(30), nullable=True)
    specialty = Column(String(100), nullable=False)
    experience = Column(Integer, default=0)
    license_number = Column(String(100), nullable=True)
    preferred_area = Column(String(200), nullable=False)
    available_time = Column(String(100), nullable=True)
    introduction = Column(Text, nullable=True)
    status = Column(String(30), default="submitted")
    created_at = Column(DateTime, default=datetime.utcnow)


class MatchingRequest(Base):
    __tablename__ = "carelink_matching_requests"

    id = Column(Integer, primary_key=True)
    center_id = Column(Integer, nullable=False, index=True)
    patient_id = Column(Integer, nullable=False)
    guardian_name = Column(String(100), nullable=False)
    guardian_phone = Column(String(30), nullable=True)
    specialty = Column(String(100), nullable=False)
    requested_area = Column(String(200), nullable=False)
    requested_time = Column(String(100), nullable=True)
    message = Column(Text, nullable=True)
    status = Column(String(30), default="received")
    assigned_nurse_id = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class CenterMember(Base):
    __tablename__ = "carelink_center_members"

    id = Column(Integer, primary_key=True)
    center_id = Column(Integer, nullable=False, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(200), nullable=False)
    role = Column(String(40), default="staff")
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class NotificationRecord(Base):
    __tablename__ = "carelink_notifications"

    id = Column(Integer, primary_key=True)
    center_id = Column(Integer, nullable=False, index=True)
    recipient = Column(String(100), nullable=False)
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    category = Column(String(50), default="general")
    read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
