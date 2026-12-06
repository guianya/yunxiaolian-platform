"""资源库路由：人才 / 教授 / 专利 / 科研课题。统一的小型 CRUD。"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import require_roles
from ..models import Patent, Professor, ResearchProject, Talent, User
from ..schemas import PatentIn, ProfessorIn, ResearchIn, TalentIn

router = APIRouter(tags=["resources"])

_CONFIGS = {
    "talents": (Talent, TalentIn),
    "professors": (Professor, ProfessorIn),
    "patents": (Patent, PatentIn),
    "research": (ResearchProject, ResearchIn),
}


def _out(obj) -> dict:
    return {c.name: getattr(obj, c.name) for c in obj.__table__.columns if c.name not in ("created_at", "updated_at")}


@router.get("/resources/{kind}")
def list_resources(kind: str, status: str | None = None, db: Session = Depends(get_db)):
    if kind not in _CONFIGS:
        raise HTTPException(404, "未知资源类型")
    model, _ = _CONFIGS[kind]
    stmt = select(model)
    stmt = stmt.where(model.status == status) if status else stmt.where(model.status == "approved")
    return [_out(o) for o in db.scalars(stmt.order_by(model.id.desc())).all()]


@router.post("/resources/{kind}", status_code=201)
def create_resource(
    kind: str,
    body: TalentIn | ProfessorIn | PatentIn | ResearchIn,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("enterprise", "school")),
):
    if kind not in _CONFIGS:
        raise HTTPException(404, "未知资源类型")
    model, schema = _CONFIGS[kind]
    if not isinstance(body, schema):
        raise HTTPException(422, "字段与该资源类型不匹配")
    obj = model(**body.model_dump(), status="reviewing")
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return _out(obj)


@router.post("/resources/{kind}/{item_id}/review")
def review_resource(
    kind: str,
    item_id: int,
    approve: bool = True,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles("admin")),
):
    if kind not in _CONFIGS:
        raise HTTPException(404, "未知资源类型")
    model, _ = _CONFIGS[kind]
    obj = db.get(model, item_id)
    if obj is None:
        raise HTTPException(404, "记录不存在")
    obj.status = "approved" if approve else "rejected"
    db.commit()
    return _out(obj)
