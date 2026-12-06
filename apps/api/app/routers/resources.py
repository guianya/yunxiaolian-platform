"""资源目录路由：人才/教授/专利/科研/岗位/设备/培养项目等，通用列表 + 创建 + 审核。

- 公开列表只返回 review_status=approved 的记录
- 管理员可用 ?all=1 查看全部，或用 ?review_status=reviewing 拉取待审核队列
"""
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import get_current_user_optional, require_roles
from ..models import (
    Course, Equipment, Job, Patent, Professor, ProfessorNeed, ResearchProject,
    Talent, TrainingProgram, User,
)
from ..schemas import ReviewRequest

router = APIRouter(tags=["resources"])

_KINDS: dict[str, type] = {
    "talents": Talent,
    "professors": Professor,
    "professor-needs": ProfessorNeed,
    "courses": Course,
    "patents": Patent,
    "research": ResearchProject,
    "jobs": Job,
    "equipment": Equipment,
    "training-programs": TrainingProgram,
}


def _out(obj) -> dict:
    return {c.name: getattr(obj, c.name) for c in obj.__table__.columns if c.name not in ("created_at", "updated_at")}


def _get_model(kind: str):
    model = _KINDS.get(kind)
    if model is None:
        raise HTTPException(404, "未知资源类型")
    return model


@router.get("/resources/{kind}")
def list_resources(
    kind: str,
    status: str | None = None,
    review_status: str | None = None,
    all: bool = False,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user_optional),
):
    model = _get_model(kind)
    stmt = select(model)
    if all or review_status:
        if user is None or user.role != "admin":
            raise HTTPException(403, "仅管理员可查看全部/审核队列")
        if review_status:
            stmt = stmt.where(model.review_status == review_status)
    else:
        stmt = stmt.where(model.review_status == "approved")
    if status:
        stmt = stmt.where(model.status == status)
    return [_out(o) for o in db.scalars(stmt.order_by(model.id)).all()]


@router.post("/resources/{kind}", status_code=201)
def create_resource(
    kind: str,
    body: dict[str, Any],
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("enterprise", "school")),
):
    model = _get_model(kind)
    cols = {c.name for c in model.__table__.columns} - {"id", "created_at", "updated_at", "review_status"}
    data = {k: v for k, v in body.items() if k in cols}
    obj = model(**data, review_status="reviewing")
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return _out(obj)


@router.post("/resources/{kind}/{item_id}/review")
def review_resource(
    kind: str,
    item_id: int,
    body: ReviewRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles("admin")),
):
    model = _get_model(kind)
    obj = db.get(model, item_id)
    if obj is None:
        raise HTTPException(404, "记录不存在")
    obj.review_status = "approved" if body.approve else "rejected"
    db.commit()
    return _out(obj)
