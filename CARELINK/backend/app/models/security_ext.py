from sqlalchemy import Column, Integer, String, Boolean, DateTime
from datetime import datetime
from app.services.carelink_store import Base

class Account(Base):
    __tablename__ = "carelink_accounts"

    id = Column(Integer, primary_key=True)
    center_id = Column(Integer, nullable=False, index=True)
    email = Column(String(200), unique=True, nullable=False, index=True)
    name = Column(String(100), nullable=False)
    password_hash = Column(String(300), nullable=False)
    role = Column(String(30), default="staff")
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
