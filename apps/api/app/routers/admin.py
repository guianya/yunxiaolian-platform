"""管理端：平台统计、审计日志、待审核队列。"""
from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import require_admin
from ..models import (
    AuditLog, DataAsset, Demand, Enterprise, Institution, Intent, Project, User,
)
from ..schemas import AuditLogOut

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/stats")
def admin_stats(db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    def count(model, *conds):
        return db.scalar(select(func.count()).select_from(model).where(*conds)) or 0

    return {
        "enterprises": {
            "total": count(Enterprise, Enterprise.status == "approved"),
            "reviewing": count(Enterprise, Enterprise.status == "reviewing"),
        },
        "institutions": {"total": count(Institution, Institution.status == "approved")},
        "users": {"total": count(User)},
        "demands": {
            "total": count(Demand),
            "recruiting": count(Demand, Demand.status == "recruiting"),
            "negotiating": count(Demand, Demand.status == "negotiating"),
            "reviewing": count(Demand, Demand.status == "reviewing"),
        },
        "intents": {
            "total": count(Intent),
            "pending": count(Intent, Intent.status == "pending"),
            "chatting": count(Intent, Intent.status == "chatting"),
            "cooperated": count(Intent, Intent.status == "cooperated"),
        },
        "projects": {
            "total": count(Project),
            "inProgress": count(Project, Project.status.in_(("in_progress", "signing"))),
        },
        "assets": {"total": count(DataAsset)},
    }


@router.get("/audit-logs", response_model=list[AuditLogOut])
def audit_logs(limit: int = 100, db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    return db.scalars(select(AuditLog).order_by(AuditLog.id.desc()).limit(min(limit, 500))).all()


@router.get("/review-queue")
def review_queue(db: Session = Depends(get_db), admin: User = Depends(require_admin)):
    enterprises = db.scalars(select(Enterprise).where(Enterprise.status == "reviewing")).all()
    demands = db.scalars(select(Demand).where(Demand.status == "reviewing")).all()
    return {
        "enterprises": [
            {"id": e.id, "name": e.name, "industry": e.industry, "scale": e.scale, "contactPerson": e.contact_person}
            for e in enterprises
        ],
        "demands": [
            {"id": d.id, "title": d.title, "org": d.org, "type": d.type, "publishTime": d.publish_time}
            for d in demands
        ],
    }
