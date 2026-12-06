"""个人工作台统计。"""
from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import get_current_user
from ..models import Demand, Intent, Project, TalkSession, User

router = APIRouter(prefix="/stats", tags=["stats"])


@router.get("/me")
def my_stats(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    def count(model, *conds):
        return db.scalar(select(func.count()).select_from(model).where(*conds)) or 0

    published_demands = count(Demand, Demand.publisher_id == user.id, Demand.is_supply.is_(False))
    published_supplies = count(Demand, Demand.publisher_id == user.id, Demand.is_supply.is_(True))
    pending_intents = count(Intent, Intent.receiver_id == user.id, Intent.status == "pending")
    my_sent = count(Intent, Intent.sender_id == user.id)
    sessions = db.scalar(
        select(func.count()).select_from(TalkSession)
        .join(Intent, TalkSession.intent_id == Intent.id)
        .where((Intent.sender_id == user.id) | (Intent.receiver_id == user.id))
    ) or 0
    projects = db.scalar(
        select(func.count()).select_from(Project)
        .outerjoin(TalkSession, Project.session_id == TalkSession.id)
        .outerjoin(Intent, TalkSession.intent_id == Intent.id)
        .where((Project.owner_id == user.id) | (Intent.sender_id == user.id) | (Intent.receiver_id == user.id))
    ) or 0
    total_views = db.scalar(
        select(func.coalesce(func.sum(Demand.views), 0)).where(Demand.publisher_id == user.id)
    ) or 0

    return {
        "publishedDemands": published_demands,
        "publishedSupplies": published_supplies,
        "pendingIntents": pending_intents,
        "sentIntents": my_sent,
        "activeCooperations": sessions,
        "completedProjects": projects,
        "totalViews": total_views,
    }
