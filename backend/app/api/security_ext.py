import os
import hashlib
import secrets
import jwt

from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, Header
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session

from app.services.carelink_store import get_db
from app.models.security_ext import Account

router = APIRouter(prefix="/api/v2/security", tags=["Authentication"])

SECRET = os.getenv("CARELINK_JWT_SECRET")
if not SECRET:
    SECRET = secrets.token_urlsafe(48)
    print("WARNING: CARELINK_JWT_SECRET not configured; tokens will reset on restart.")

ALGORITHM = "HS256"
ROLES = {"owner", "admin", "manager", "staff"}

def hash_password(password: str, salt: str = None):
    salt = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode(), salt.encode(), 310000
    ).hex()
    return f"{salt}${digest}"

def verify_password(password: str, stored: str):
    try:
        salt, digest = stored.split("$", 1)
        return secrets.compare_digest(hash_password(password, salt), stored)
    except Exception:
        return False

def make_token(account):
    payload = {
        "sub": str(account.id),
        "center_id": account.center_id,
        "role": account.role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=8)
    }
    return jwt.encode(payload, SECRET, algorithm=ALGORITHM)

def current_account(
    authorization: str = Header(default=""),
    db: Session = Depends(get_db)
):
    if not authorization.startswith("Bearer "):
        raise HTTPException(401, "로그인이 필요합니다.")

    try:
        token = authorization[7:]
        payload = jwt.decode(token, SECRET, algorithms=[ALGORITHM])
        account = db.query(Account).filter_by(
            id=int(payload["sub"]),
            center_id=int(payload["center_id"]),
            active=True
        ).first()
    except Exception:
        raise HTTPException(401, "로그인 정보가 유효하지 않습니다.")

    if not account:
        raise HTTPException(401, "계정을 찾을 수 없습니다.")

    return account

def require_roles(*roles):
    def dependency(account=Depends(current_account)):
        if account.role not in roles:
            raise HTTPException(403, "접근 권한이 없습니다.")
        return account
    return dependency


class RegisterInput(BaseModel):
    center_id: int = Field(gt=0)
    name: str
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)
    role: str = "owner"

class LoginInput(BaseModel):
    email: EmailStr
    password: str


@router.post("/register")
def register(data: RegisterInput, db: Session = Depends(get_db)):
    # Public registration is intentionally restricted to the first owner
    # of a center. Additional accounts must be provisioned by an owner.
    existing = db.query(Account).filter_by(
        center_id=data.center_id
    ).count()

    if existing:
        raise HTTPException(403, "기존 센터 관리자가 계정을 초대해야 합니다.")

    if data.role != "owner":
        raise HTTPException(400, "최초 계정은 owner만 등록할 수 있습니다.")

    if db.query(Account).filter_by(email=data.email).first():
        raise HTTPException(409, "이미 등록된 이메일입니다.")

    account = Account(
        center_id=data.center_id,
        name=data.name,
        email=data.email,
        password_hash=hash_password(data.password),
        role="owner"
    )
    db.add(account)
    db.commit()
    db.refresh(account)

    return {"success": True, "account_id": account.id}


@router.post("/login")
def login(data: LoginInput, db: Session = Depends(get_db)):
    account = db.query(Account).filter_by(
        email=data.email,
        active=True
    ).first()

    if not account or not verify_password(
        data.password, account.password_hash
    ):
        raise HTTPException(401, "이메일 또는 비밀번호를 확인해 주세요.")

    return {
        "access_token": make_token(account),
        "token_type": "bearer",
        "expires_in": 28800,
        "user": {
            "id": account.id,
            "name": account.name,
            "email": account.email,
            "center_id": account.center_id,
            "role": account.role
        }
    }


@router.get("/me")
def me(account=Depends(current_account)):
    return {
        "id": account.id,
        "name": account.name,
        "email": account.email,
        "center_id": account.center_id,
        "role": account.role
    }


@router.post("/members")
def create_account(
    data: RegisterInput,
    account=Depends(require_roles("owner", "admin")),
    db: Session = Depends(get_db)
):
    if data.center_id != account.center_id:
        raise HTTPException(403, "다른 센터에 계정을 생성할 수 없습니다.")

    if data.role not in ROLES - {"owner"}:
        raise HTTPException(400, "허용되지 않은 역할입니다.")

    if db.query(Account).filter_by(email=data.email).first():
        raise HTTPException(409, "이미 등록된 이메일입니다.")

    row = Account(
        center_id=account.center_id,
        name=data.name,
        email=data.email,
        password_hash=hash_password(data.password),
        role=data.role
    )
    db.add(row)
    db.commit()

    return {"success": True, "id": row.id}
