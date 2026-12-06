"""站内通知路由。"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import get_current_user
from ..models import Notification, User

router = APIRouter(prefix="/notifications", tags=["notifications"])


def _out(n: Notification) -> dict:
    return {
        "id": n.id,
        "type": n.type,
        "title": n.title,
        "desc": n.desc,
        "time": n.created_at.strftime("%Y-%m-%d %H:%M") if n.created_at else "",
        "status": n.status,
        "sender": n.sender,
        "action": n.action,
        "actionLink": n.action_link,
    }


@router.get("")
def list_notifications(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.scalars(
        select(Notification)
        .where((Notification.user_id == user.id) | (Notification.user_id.is_(None)))
        .order_by(Notification.id.desc())
    ).all()
    return [_out(n) for n in rows]


@router.post("/{notification_id}/read")
def mark_read(notification_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    n = db.get(Notification, notification_id)
    if n is None:
        raise HTTPException(404, "通知不存在")
    n.status = "read"
    db.commit()
    return _out(n)


@router.post("/read-all")
def mark_all_read(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    rows = db.scalars(
        select(Notification).where(
            (Notification.user_id == user.id) | (Notification.user_id.is_(None)),
            Notification.status == "unread",
        )
    ).all()
    for n in rows:
        n.status = "read"
    db.commit()
    return {"updated": len(rows)}


def notify(db: Session, user_id: int | None, type: str, title: str, desc: str = "",
           sender: str = "云校联平台", action: str = "", action_link: str = "") -> None:
    """供其他业务模块调用：写入一条站内通知。"""
    db.add(Notification(
        user_id=user_id, type=type, title=title, desc=desc,
        sender=sender, action=action, action_link=action_link,
    ))
