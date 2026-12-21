from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.core.database import get_db
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token
)
from app.core.auth import get_current_user
from app.core.config import settings
from app.models import Center, User, AuditLog
from app.schemas.auth import (
    CenterRegisterRequest,
    LoginRequest,
    PasswordChangeRequest
)

router = APIRouter(prefix="/api/v1/auth", tags=["Authentication"])


@router.post("/register-center", status_code=201)
def register_center(
    data: CenterRegisterRequest,
    db: Session = Depends(get_db)
):
    email = data.email.lower()

    # 가입 요청의 중복 방지
    existing = db.query(User).filter(
        User.email == email
    ).first()

    if existing:
        raise HTTPException(
            409,
            "이미 등록된 이메일입니다. 기존 센터 관리자에게 문의하세요."
        )

    try:
        center = Center(
            name=data.center_name,
            business_number=data.business_number,
            address=data.address,
            phone=data.phone,
            status="pending"
        )

        db.add(center)
        db.flush()

        admin = User(
            center_id=center.id,
            email=email,
            password_hash=hash_password(data.password),
            name=data.admin_name,
            phone=data.phone,
            role="center_admin",
            is_active=True
        )

        db.add(admin)

        db.add(AuditLog(
            center_id=center.id,
            action="CENTER_REGISTRATION",
            resource_type="CENTER"
        ))

        db.commit()

        return {
            "message": "센터 가입 신청이 접수되었습니다.",
            "center_id": center.id,
            "center_status": "pending",
            "account_status": "active",
            "next_step": "플랫폼 관리자 승인 후 서비스 이용 가능"
        }

    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "중복된 계정 또는 센터 정보입니다.")
    except Exception:
        db.rollback()
        raise


@router.post("/login")
def login(
    data: LoginRequest,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.email == data.email.lower(),
        User.center_id == data.center_id
    ).first()

    if not user or not verify_password(
        data.password,
        user.password_hash
    ):
        raise HTTPException(401, "이메일 또는 비밀번호가 올바르지 않습니다.")

    if not user.is_active:
        raise HTTPException(403, "비활성화된 계정입니다.")

    center = db.query(Center).filter(
        Center.id == user.center_id
    ).first()

    if not center or center.status != "active":
        raise HTTPException(403, "센터 승인 후 로그인할 수 있습니다.")

    token = create_access_token(
        subject=str(user.id),
        role=user.role,
        center_id=user.center_id
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role,
            "center_id": user.center_id,
            "center_name": center.name
        }
    }


@router.get("/me")
def me(user: User = Depends(get_current_user)):
    return {
        "id": user.id,
        "center_id": user.center_id,
        "name": user.name,
        "email": user.email,
        "phone": user.phone,
        "role": user.role,
        "is_active": user.is_active
    }


@router.post("/change-password")
def change_password(
    data: PasswordChangeRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not verify_password(
        data.current_password,
        user.password_hash
    ):
        raise HTTPException(400, "현재 비밀번호가 일치하지 않습니다.")

    if data.current_password == data.new_password:
        raise HTTPException(400, "새 비밀번호를 다르게 설정해 주세요.")

    user.password_hash = hash_password(data.new_password)

    db.add(AuditLog(
        center_id=user.center_id,
        user_id=user.id,
        action="PASSWORD_CHANGED",
        resource_type="USER",
        resource_id=user.id
    ))

    db.commit()

    return {"message": "비밀번호가 변경되었습니다."}
