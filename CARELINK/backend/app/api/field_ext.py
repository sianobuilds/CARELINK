import os
import uuid
import base64
import hashlib
import binascii

from pathlib import Path
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.services.carelink_store import get_db, VisitRecord
from app.models.field_ext import (
    FieldVisitRecord, VisitEvidence,
    VisitSignature, FieldNotification
)
from app.api.security_ext import current_account

router = APIRouter(prefix="/api/v2/field", tags=["Field Operations"])

STORAGE = Path(os.getenv("CARELINK_STORAGE", "./uploads"))
MAX_IMAGE_SIZE = 8 * 1024 * 1024


def get_visit(db, visit_id, center_id):
    visit = db.query(VisitRecord).filter_by(
        id=visit_id, center_id=center_id
    ).first()

    if not visit:
        raise HTTPException(404, "방문 일정을 찾을 수 없습니다.")

    return visit


class FieldRecordInput(BaseModel):
    visit_id: int
    record_type: str
    content: str = Field(min_length=1, max_length=10000)
    observations: str | None = None


class SignatureInput(BaseModel):
    visit_id: int
    signer_name: str = Field(min_length=2, max_length=100)
    signer_role: str
    signature_data: str


class NotificationInput(BaseModel):
    title: str
    message: str
    category: str = "visit"
    recipient_id: int | None = None


@router.get("/visits")
def field_visits(
    account=Depends(current_account),
    db: Session = Depends(get_db)
):
    rows = db.query(VisitRecord).filter_by(
        center_id=account.center_id
    ).order_by(VisitRecord.start_at.desc()).limit(200).all()

    return [{
        "id": x.id,
        "patient_id": x.patient_id,
        "nurse_id": x.nurse_id,
        "start_at": x.start_at.isoformat(),
        "end_at": x.end_at.isoformat(),
        "status": x.status
    } for x in rows]


@router.get("/visits/{visit_id}/records")
def visit_records(
    visit_id: int,
    account=Depends(current_account),
    db: Session = Depends(get_db)
):
    get_visit(db, visit_id, account.center_id)

    rows = db.query(FieldVisitRecord).filter_by(
        center_id=account.center_id,
        visit_id=visit_id
    ).order_by(FieldVisitRecord.created_at.desc()).all()

    return [{
        "id": x.id,
        "record_type": x.record_type,
        "content": x.content,
        "observations": x.observations,
        "created_at": x.created_at.isoformat()
    } for x in rows]


@router.post("/records", status_code=201)
def create_field_record(
    data: FieldRecordInput,
    account=Depends(current_account),
    db: Session = Depends(get_db)
):
    visit = get_visit(db, data.visit_id, account.center_id)

    if account.role == "staff" and account.id != visit.nurse_id:
        raise HTTPException(403, "배정된 담당자만 기록할 수 있습니다.")

    if visit.status not in ["in_progress", "completed"]:
        raise HTTPException(409, "방문 시작 후 기록할 수 있습니다.")

    row = FieldVisitRecord(
        center_id=account.center_id,
        visit_id=visit.id,
        nurse_id=visit.nurse_id,
        patient_id=visit.patient_id,
        **data.model_dump(exclude={"visit_id"})
    )

    db.add(row)
    db.commit()

    return {"success": True, "record_id": row.id}


@router.post("/evidence/{visit_id}", status_code=201)
async def upload_evidence(
    visit_id: int,
    file: UploadFile = File(...),
    account=Depends(current_account),
    db: Session = Depends(get_db)
):
    visit = get_visit(db, visit_id, account.center_id)

    if account.role == "staff" and account.id != visit.nurse_id:
        raise HTTPException(403, "담당 간호사만 증빙을 등록할 수 있습니다.")

    if file.content_type not in ["image/jpeg", "image/png"]:
        raise HTTPException(415, "JPG 또는 PNG만 허용됩니다.")

    content = await file.read(MAX_IMAGE_SIZE + 1)

    if len(content) > MAX_IMAGE_SIZE:
        raise HTTPException(413, "이미지는 8MB 이하여야 합니다.")

    valid = (
        content.startswith(b"\xff\xd8\xff")
        if file.content_type == "image/jpeg"
        else content.startswith(b"\x89PNG\r\n\x1a\n")
    )

    if not valid:
        raise HTTPException(415, "이미지 파일이 올바르지 않습니다.")

    extension = ".jpg" if file.content_type == "image/jpeg" else ".png"
    key = f"{account.center_id}/evidence/{uuid.uuid4().hex}{extension}"

    destination = STORAGE / key
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_bytes(content)

    digest = hashlib.sha256(content).hexdigest()

    row = VisitEvidence(
        center_id=account.center_id,
        visit_id=visit_id,
        file_key=key,
        file_hash=digest,
        evidence_type="photo"
    )

    db.add(row)
    db.commit()

    return {
        "success": True,
        "evidence_id": row.id,
        "sha256": digest
    }


@router.get("/evidence/{visit_id}")
def list_evidence(
    visit_id: int,
    account=Depends(current_account),
    db: Session = Depends(get_db)
):
    get_visit(db, visit_id, account.center_id)

    rows = db.query(VisitEvidence).filter_by(
        center_id=account.center_id,
        visit_id=visit_id
    ).all()

    return [{
        "id": x.id,
        "file_key": x.file_key,
        "sha256": x.file_hash,
        "created_at": x.created_at.isoformat()
    } for x in rows]


@router.post("/signatures", status_code=201)
def create_signature(
    data: SignatureInput,
    account=Depends(current_account),
    db: Session = Depends(get_db)
):
    visit = get_visit(db, data.visit_id, account.center_id)

    if account.role == "staff" and account.id != visit.nurse_id:
        raise HTTPException(403, "담당 간호사만 등록할 수 있습니다.")

    if data.signer_role not in ["guardian", "nurse"]:
        raise HTTPException(400, "서명자 유형이 올바르지 않습니다.")

    if data.signer_role == "nurse" and data.signer_name != account.name:
        raise HTTPException(403, "로그인 계정과 서명자 이름이 다릅니다.")

    prefix = "data:image/png;base64,"
    if not data.signature_data.startswith(prefix):
        raise HTTPException(400, "서명 이미지 형식이 올바르지 않습니다.")

    try:
        raw = base64.b64decode(
            data.signature_data[len(prefix):],
            validate=True
        )
    except (ValueError, binascii.Error):
        raise HTTPException(400, "서명 데이터가 올바르지 않습니다.")

    if len(raw) > MAX_IMAGE_SIZE or not raw.startswith(b"\x89PNG\r\n\x1a\n"):
        raise HTTPException(400, "유효한 PNG 서명이 아닙니다.")

    key = f"{account.center_id}/signatures/{uuid.uuid4().hex}.png"
    destination = STORAGE / key
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_bytes(raw)

    row = VisitSignature(
        center_id=account.center_id,
        visit_id=data.visit_id,
        signer_name=data.signer_name,
        signer_role=data.signer_role,
        signature_key=key
    )

    db.add(row)
    db.commit()

    return {"success": True, "signature_id": row.id}


@router.get("/notifications")
def get_notifications(
    account=Depends(current_account),
    db: Session = Depends(get_db)
):
    rows = db.query(FieldNotification).filter(
        FieldNotification.center_id == account.center_id,
        (FieldNotification.recipient_id == None) |
        (FieldNotification.recipient_id == account.id)
    ).order_by(FieldNotification.created_at.desc()).limit(100).all()

    return [{
        "id": x.id,
        "title": x.title,
        "message": x.message,
        "category": x.category,
        "status": x.status,
        "created_at": x.created_at.isoformat()
    } for x in rows]


@router.post("/notifications")
def create_notification(
    data: NotificationInput,
    account=Depends(current_account),
    db: Session = Depends(get_db)
):
    if account.role not in ["owner", "admin", "manager"]:
        raise HTTPException(403, "알림 등록 권한이 없습니다.")

    row = FieldNotification(
        center_id=account.center_id,
        **data.model_dump()
    )

    db.add(row)
    db.commit()

    return {"success": True, "notification_id": row.id}


@router.patch("/notifications/{notification_id}/read")
def read_notification(
    notification_id: int,
    account=Depends(current_account),
    db: Session = Depends(get_db)
):
    row = db.query(FieldNotification).filter(
        FieldNotification.id == notification_id,
        FieldNotification.center_id == account.center_id,
        (FieldNotification.recipient_id == None) |
        (FieldNotification.recipient_id == account.id)
    ).first()

    if not row:
        raise HTTPException(404, "알림을 찾을 수 없습니다.")

    row.status = "read"
    db.commit()

    return {"success": True}
