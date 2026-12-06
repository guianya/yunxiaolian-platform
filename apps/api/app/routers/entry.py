"""企业入驻 / 院系入驻 路由。"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import get_current_user, require_admin, require_roles
from ..models import AuditLog, Enterprise, Institution, User
from ..schemas import EnterpriseIn, ReviewRequest

router = APIRouter(tags=["entry"])


def _enterprise_out(e: Enterprise) -> dict:
    return {
        "id": e.id,
        "name": e.name,
        "creditCode": e.credit_code,
        "industry": e.industry,
        "scale": e.scale,
        "certLevel": e.cert_level,
        "status": e.status,
        "contactPerson": e.contact_person,
        "contactPhone": e.contact_phone,
        "typeTag": e.type_tag,
        "alumniYear": e.alumni_year,
        "alumniMajor": e.alumni_major,
        "reviewer": e.reviewer,
        "intro": e.intro,
        "rejectReason": e.reject_reason,
        "ownerId": e.owner_id,
        "createdAt": e.created_at.strftime("%Y-%m-%d") if e.created_at else "",
    }


@router.get("/enterprises")
def list_enterprises(status: str | None = None, db: Session = Depends(get_db)):
    stmt = select(Enterprise)
    if status == "all":
        pass  # 管理端查看全部
    elif status:
        stmt = stmt.where(Enterprise.status == status)
    else:
        stmt = stmt.where(Enterprise.status == "approved")
    return [_enterprise_out(e) for e in db.scalars(stmt.order_by(Enterprise.id)).all()]


@router.post("/enterprises/apply", status_code=201)
def apply_enterprise(
    body: EnterpriseIn,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("enterprise")),
):
    if user.enterprise_id and user.enterprise_status in ("reviewing", "approved"):
        raise HTTPException(409, "您已提交过入驻申请")
    if db.scalar(select(Enterprise).where(Enterprise.name == body.name)):
        raise HTTPException(409, "该企业名称已入驻或正在审核")
    enterprise = Enterprise(
        name=body.name,
        credit_code=body.credit_code,
        industry=body.industry,
        scale=body.scale,
        contact_person=body.contact_person or user.name,
        contact_phone=body.contact_phone or user.phone,
        intro=body.intro,
        status="reviewing",
        owner_id=user.id,
    )
    user.enterprise_status = "reviewing"
    user.enterprise = enterprise
    db.add(enterprise)
    db.add(AuditLog(actor=user.name, action="申请企业入驻", target=body.name))
    db.commit()
    db.refresh(enterprise)
    return _enterprise_out(enterprise)


@router.get("/enterprises/mine")
def my_enterprise(db: Session = Depends(get_db), user: User = Depends(require_roles("enterprise"))):
    if user.enterprise is None:
        return None
    return _enterprise_out(user.enterprise)


@router.post("/enterprises/{enterprise_id}/review")
def review_enterprise(
    enterprise_id: int,
    body: ReviewRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    enterprise = db.get(Enterprise, enterprise_id)
    if enterprise is None:
        raise HTTPException(404, "企业不存在")
    if enterprise.status != "reviewing":
        raise HTTPException(409, "该企业不在审核中")
    enterprise.status = "approved" if body.approve else "rejected"
    enterprise.reject_reason = "" if body.approve else body.reason
    owner = db.get(User, enterprise.owner_id) if enterprise.owner_id else None
    if owner:
        owner.enterprise_status = enterprise.status
    db.add(
        AuditLog(
            actor=admin.name,
            action="审核企业入驻",
            target=enterprise.name,
            detail="通过" if body.approve else f"驳回: {body.reason}",
        )
    )
    db.commit()
    return _enterprise_out(enterprise)


@router.get("/institutions")
def list_institutions(status: str | None = None, db: Session = Depends(get_db)):
    stmt = select(Institution)
    stmt = stmt.where(Institution.status == status) if status else stmt.where(Institution.status == "approved")
    items = db.scalars(stmt.order_by(Institution.id)).all()
    return [
        {"id": i.id, "name": i.name, "category": i.category, "contact": i.contact, "status": i.status, "intro": i.intro}
        for i in items
    ]


@router.post("/institutions/{institution_id}/review")
def review_institution(
    institution_id: int,
    body: ReviewRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    inst = db.get(Institution, institution_id)
    if inst is None:
        raise HTTPException(404, "院系不存在")
    inst.status = "approved" if body.approve else "rejected"
    db.add(AuditLog(actor=admin.name, action="审核院系入驻", target=inst.name, detail="通过" if body.approve else f"驳回: {body.reason}"))
    db.commit()
    return {"id": inst.id, "status": inst.status}
