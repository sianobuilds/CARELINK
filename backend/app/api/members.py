import secrets
import hashlib
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr, Field

from app.core.database import get_db
from app.core.auth import CenterManager, get_current_user
from app.core.security import hash_password
from app.models import User, CenterInvitation, AuditLog

router = APIRouter(prefix="/api/v1/members", tags=["Members"])


class InvitationCreate(BaseModel):
    email: EmailStr
    role: str


class InvitationAccept(BaseModel):
    invitation_code: str
    name: str = Field(min_length=2, max_length=100)
    password: str = Field(min_length=12, max_length=128)


@router.post("/invite")
def invite_member(
    data: InvitationCreate,
    user: User = Depends(CenterManager),
    db: Session = Depends(get_db)
):
    if data.role not in {"staff", "nurse"}:
        raise HTTPException(400, "허용되지 않는 직원 역할입니다.")

    email = data.email.lower()

    existing = db.query(User).filter(
        User.center_id == user.center_id,
        User.email == email
    ).first()

    if existing:
        raise HTTPException(409, "이미 가입된 사용자입니다.")

    raw_code = secrets.token_urlsafe(32)

    invitation = CenterInvitation(
        center_id=user.center_id,
        email=email,
        role=data.role,
        invitation_code_hash=hashlib.sha256(
            raw_code.encode()
        ).hexdigest(),
        expires_at=datetime.utcnow() + timedelta(hours=48)
    )

    db.add(invitation)

    db.add(AuditLog(
        center_id=user.center_id,
        user_id=user.id,
        action="MEMBER_INVITED",
        resource_type="INVITATION"
    ))

    db.commit()

    # 실제 이메일 발송 서비스 연결 전까지 관리자가 초대 코드를 전달해야 함.
    return {
        "message": "초대 코드가 생성되었습니다.",
        "invitation_code": raw_code,
        "expires_at": invitation.expires_at.isoformat(),
        "delivery_status": "manual_delivery_required"
    }


@router.post("/accept-invitation")
def accept_invitation(
    data: InvitationAccept,
    db: Session = Depends(get_db)
):
    code_hash = hashlib.sha256(
        data.invitation_code.encode()
    ).hexdigest()

    invitation = db.query(CenterInvitation).filter(
        CenterInvitation.invitation_code_hash == code_hash,
        CenterInvitation.accepted_at.is_(None),
        CenterInvitation.expires_at > datetime.utcnow()
    ).first()

    if not invitation:
        raise HTTPException(400, "유효하지 않거나 만료된 초대입니다.")

    existing = db.query(User).filter(
        User.center_id == invitation.center_id,
        User.email == invitation.email
    ).first()

    if existing:
        raise HTTPException(409, "이미 등록된 계정입니다.")

    account = User(
        center_id=invitation.center_id,
        email=invitation.email,
        password_hash=hash_password(data.password),
        name=data.name,
        role=invitation.role,
        is_active=True
    )

    db.add(account)
    invitation.accepted_at = datetime.utcnow()

    db.add(AuditLog(
        center_id=invitation.center_id,
        action="INVITATION_ACCEPTED",
        resource_type="USER"
    ))

    db.commit()

    return {"message": "센터 계정 등록 완료"}
