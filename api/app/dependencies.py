from typing import Annotated

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import ValidationError
from sqlalchemy.orm import Session

from app.database import get_session
from app.models import User
from app.services.auth import ensure_user, get_issuer, verify_token

Database = Annotated[Session, Depends(get_session)]
Bearer = Annotated[
    HTTPAuthorizationCredentials | None, Depends(HTTPBearer(auto_error=False))
]


def authenticated_user(credentials: Bearer, session: Database) -> User:
    challenge = {"WWW-Authenticate": "Bearer"}
    if credentials is None:
        raise HTTPException(401, "Bạn cần đăng nhập.", headers=challenge)
    issuer = get_issuer()
    if issuer is None:
        raise HTTPException(503, "Dịch vụ đăng nhập chưa sẵn sàng.")
    try:
        identity = verify_token(credentials.credentials, issuer)
    except jwt.PyJWKClientConnectionError as exc:
        raise HTTPException(503, "Dịch vụ đăng nhập chưa sẵn sàng.") from exc
    except (jwt.PyJWTError, ValidationError) as exc:
        raise HTTPException(
            401, "Phiên đăng nhập không hợp lệ.", headers=challenge
        ) from exc
    user = ensure_user(session, identity)
    if user.is_locked:
        raise HTTPException(403, "Tài khoản đã bị khóa.")
    return user


Member = Annotated[User, Depends(authenticated_user)]


def require_admin(user: Member) -> User:
    if user.role != "admin":
        raise HTTPException(403, "Bạn cần quyền quản trị.")
    return user


Admin = Annotated[User, Depends(require_admin)]
