"""Auth routes: register / login / me."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import get_current_user
from ..models import User
from ..schemas import LoginRequest, RegisterRequest, TokenResponse, UserOut
from ..security import create_access_token, hash_password, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])

# 前端角色标识 → 后端角色标识
_ROLE_MAP = {"user": "enterprise", "school": "school", "admin": "admin"}


@router.post("/register", response_model=TokenResponse, status_code=201)
def register(body: RegisterRequest, db: Session = Depends(get_db)):
    account = body.account.strip()
    if not account:
        raise HTTPException(400, "账号不能为空")
    if db.scalar(select(User).where(User.account == account)):
        raise HTTPException(409, "该账号已被注册")
    user = User(
        account=account,
        password_hash=hash_password(body.password),
        name=body.name.strip() or account,
        role=_ROLE_MAP[body.role],
        department=body.department,
        graduation_year=body.graduation_year,
        phone=body.phone,
        email=body.email,
        info=(f"{body.graduation_year}{body.department}" if body.role == "user" else f"{body.department} · 申请入驻中"),
        enterprise_status="none",
        school_status="reviewing" if body.role == "school" else "none",
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return TokenResponse(token=create_access_token(str(user.id), user.role), user=UserOut.model_validate(user))


@router.post("/login", response_model=TokenResponse)
def login(body: LoginRequest, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.account == body.account.strip()))
    if user is None or not verify_password(body.password, user.password_hash):
        raise HTTPException(401, "账号或密码错误")
    expected_role = _ROLE_MAP[body.role]
    if user.role != expected_role:
        raise HTTPException(403, "该账号不属于所选登录入口，请切换角色后重试")
    return TokenResponse(token=create_access_token(str(user.id), user.role), user=UserOut.model_validate(user))


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user
