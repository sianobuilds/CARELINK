from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from jwt.exceptions import InvalidTokenError

from app.core.database import get_db
from app.core.security import decode_access_token
from app.models import User, Center

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):
    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="인증이 필요합니다.",
        headers={"WWW-Authenticate": "Bearer"}
    )

    try:
        payload = decode_access_token(token)
        user_id = int(payload["sub"])
    except (InvalidTokenError, ValueError, KeyError, TypeError):
        raise unauthorized

    user = db.query(User).filter(
        User.id == user_id,
        User.is_active.is_(True)
    ).first()

    if not user:
        raise unauthorized

    # 토큰과 DB의 권한 및 센터 정보 일치 여부 확인
    if payload.get("role") != user.role:
        raise unauthorized

    if payload.get("center_id") != user.center_id:
        raise unauthorized

    if user.center_id is not None:
        center = db.query(Center).filter(
            Center.id == user.center_id,
            Center.status == "active"
        ).first()

        if not center:
            raise HTTPException(403, "이용할 수 없는 센터입니다.")

    return user


def require_roles(*roles):
    def checker(user: User = Depends(get_current_user)):
        if user.role not in roles:
            raise HTTPException(
                status_code=403,
                detail="해당 기능에 접근할 권한이 없습니다."
            )
        return user
    return checker


def get_center_id(user: User = Depends(get_current_user)):
    if user.center_id is None:
        raise HTTPException(
            status_code=403,
            detail="센터 소속 계정이 아닙니다."
        )
    return user.center_id


CenterManager = require_roles("center_admin", "platform_admin")
PlatformAdmin = require_roles("platform_admin")
StaffUser = require_roles("center_admin", "staff", "nurse")
