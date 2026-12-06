"""洽谈意向（Intent）与会话（Session）、项目（Project）路由 —— 撮合核心闭环。

状态机规则（见 design-doc.md）：
- 需求有任一意向处于 pending/accepted/chatting → negotiating
- 意向全部 rejected/terminated → 需求恢复 recruiting
- 意向 cooperated → 需求 completed，生成合作项目
"""
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import get_current_user, require_roles
from ..models import AuditLog, Demand, Intent, Message, Project, TalkSession, User
from ..schemas import IntentIn, IntentResponseIn, MessageIn, SessionStatusIn
from .notifications import notify

router = APIRouter(tags=["match"])

ACTIVE = ("pending", "accepted", "chatting")


def _derive_demand_status(db: Session, demand: Demand) -> None:
    db.flush()  # session 关闭了 autoflush，先落库再聚合查询
    statuses = db.scalars(select(Intent.status).where(Intent.demand_id == demand.id)).all()
    if not statuses:
        if demand.status in ("negotiating", "completed"):
            demand.status = "recruiting"
        return
    if any(s in ACTIVE for s in statuses):
        demand.status = "negotiating"
    elif "cooperated" in statuses:
        demand.status = "completed"
    else:
        demand.status = "recruiting"


def _session_id_of(db: Session, intent_id: int) -> int | None:
    return db.scalar(select(TalkSession.id).where(TalkSession.intent_id == intent_id))


def _intent_out(db: Session, intent: Intent, user: User) -> dict:
    demand = intent.demand
    direction = "outgoing" if intent.sender_id == user.id else "incoming"
    # 对方信息：发起方看到的是需求方联系人；接收方看到的是发起方
    if direction == "outgoing":
        target_org = demand.org
        target_contact = demand.contact
        target_role = demand.contact_role
    else:
        sender = intent.sender
        target_org = intent.target_org or (sender.enterprise.name if sender.enterprise else sender.department)
        target_contact = sender.name
        target_role = sender.info or ("创始人" if sender.role == "enterprise" else "负责人")
    return {
        "id": intent.id,
        "title": demand.title,
        "targetOrg": target_org,
        "targetContact": target_contact,
        "targetRole": target_role,
        "type": demand.type,
        "direction": direction,
        "intentStatus": intent.status,
        "myResponse": None,
        "message": intent.message,
        "time": intent.created_at.strftime("%Y-%m-%d %H:%M") if intent.created_at else "",
        "unread": intent.unread if direction == "incoming" else False,
        "isSupply": demand.is_supply,
        "budget": demand.budget,
        "sessionId": _session_id_of(db, intent.id) or 0,
        "demandId": demand.id,
        "demandStatus": demand.status,
    }


@router.post("/demands/{demand_id}/intents", status_code=201)
def create_intent(
    demand_id: int,
    body: IntentIn,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("enterprise", "school")),
):
    demand = db.get(Demand, demand_id)
    if demand is None:
        raise HTTPException(404, "需求不存在")
    if demand.status not in ("recruiting", "negotiating"):
        raise HTTPException(409, "当前需求状态不可发起洽谈")
    if demand.publisher_id == user.id:
        raise HTTPException(400, "不能对自己发布的内容发起洽谈")
    existing = db.scalar(
        select(Intent).where(
            Intent.demand_id == demand_id,
            Intent.sender_id == user.id,
            Intent.status.in_(ACTIVE),
        )
    )
    if existing:
        raise HTTPException(409, "您已对该需求发起过洽谈，请等待对方响应")
    intent = Intent(
        demand_id=demand_id,
        sender_id=user.id,
        receiver_id=demand.publisher_id,
        target_org=user.enterprise.name if user.enterprise else user.department or user.name,
        target_contact=user.name,
        target_role=user.info,
        message=body.message,
        status="pending",
        unread=True,
    )
    db.add(intent)
    demand.status = "negotiating"
    db.add(AuditLog(actor=user.name, action="发起洽谈", target=demand.title))
    notify(db, demand.publisher_id, "洽谈申请",
           f"【{demand.title}】收到新的洽谈意向",
           f"{intent.target_org or user.name}发起合作洽谈：{body.message[:80]}",
           sender=intent.target_org or user.name, action="查看意向", action_link="/user/match")
    db.commit()
    db.refresh(intent)
    return _intent_out(db, intent, user)


@router.get("/intents")
def list_intents(
    box: str = Query("incoming", description="incoming=待我处理 / outgoing=我发起的"),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    if user.role == "admin":
        stmt = select(Intent)
    elif box == "outgoing":
        stmt = select(Intent).where(Intent.sender_id == user.id)
    else:
        stmt = select(Intent).where(Intent.receiver_id == user.id)
    intents = db.scalars(stmt.order_by(Intent.id.desc())).all()
    return [_intent_out(db, i, user) for i in intents]


@router.post("/intents/{intent_id}/respond")
def respond_intent(
    intent_id: int,
    body: IntentResponseIn,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("enterprise", "school")),
):
    intent = db.get(Intent, intent_id)
    if intent is None:
        raise HTTPException(404, "意向不存在")
    if intent.receiver_id != user.id:
        raise HTTPException(403, "仅接收方可响应")
    if intent.status != "pending":
        raise HTTPException(409, "该意向已处理")
    intent.unread = False
    demand = intent.demand
    if body.accept:
        intent.status = "chatting"
        session = TalkSession(
            intent_id=intent.id,
            demand_id=demand.id,
            title=demand.title,
            party_a=intent.target_org or intent.sender.name,
            party_b=demand.org,
            status="chatting",
        )
        db.add(session)
        db.flush()
        db.add(
            Message(
                session_id=session.id,
                sender_id=None,
                sender_name="系统",
                content="双方已同意洽谈，会话已建立。",
                msg_type="system",
            )
        )
        db.add(AuditLog(actor=user.name, action="同意洽谈", target=demand.title))
        notify(db, intent.sender_id, "洽谈回复",
               f"【{demand.title}】洽谈意向已被同意",
               f"{user.name} 已同意您的洽谈意向，可以进入合作会话。",
               sender=demand.org, action="进入会话", action_link="/user/match")
    else:
        intent.status = "rejected"
        db.add(AuditLog(actor=user.name, action="拒绝洽谈", target=demand.title))
        notify(db, intent.sender_id, "洽谈回复",
               f"【{demand.title}】洽谈意向被拒绝",
               f"{user.name} 拒绝了您的洽谈意向。",
               sender=demand.org)
    _derive_demand_status(db, demand)
    db.commit()
    return _intent_out(db, intent, user)


# ── 会话 ──────────────────────────────────────────────────────────────

def _session_participant(session: TalkSession, user: User) -> bool:
    intent = session.intent
    return user.id in (intent.sender_id, intent.receiver_id) or user.role == "admin"


def _session_out(db: Session, s: TalkSession) -> dict:
    last = s.messages[-1] if s.messages else None
    return {
        "id": s.id,
        "intentId": s.intent_id,
        "demandId": s.demand_id,
        "title": s.title,
        "partyA": s.party_a,
        "partyB": s.party_b,
        "status": s.status,
        "lastMessage": last.content if last else "",
        "lastTime": last.created_at.strftime("%Y-%m-%d %H:%M") if last and last.created_at else "",
    }


@router.get("/sessions")
def list_sessions(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role == "admin":
        stmt = select(TalkSession).order_by(TalkSession.id.desc())
    else:
        stmt = (
            select(TalkSession)
            .join(Intent, TalkSession.intent_id == Intent.id)
            .where((Intent.sender_id == user.id) | (Intent.receiver_id == user.id))
            .order_by(TalkSession.id.desc())
        )
    sessions = db.scalars(stmt).all()
    return [_session_out(db, s) for s in sessions]


@router.get("/sessions/{session_id}")
def get_session(session_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    session = db.get(TalkSession, session_id)
    if session is None:
        raise HTTPException(404, "会话不存在")
    if not _session_participant(session, user):
        raise HTTPException(403, "无权查看该会话")
    out = _session_out(db, session)
    intent = session.intent
    partner = intent.receiver if intent.sender_id == user.id else intent.sender
    out["partnerName"] = session.party_b if intent.sender_id == user.id else session.party_a
    out["contactName"] = partner.name if partner else ""
    out["contactRole"] = (partner.info if partner else "") or ""
    out["partnerType"] = "高校院系" if (partner and partner.role == "school") else "校友企业"
    return out


@router.get("/sessions/{session_id}/messages")
def list_messages(session_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    session = db.get(TalkSession, session_id)
    if session is None:
        raise HTTPException(404, "会话不存在")
    if not _session_participant(session, user):
        raise HTTPException(403, "无权查看该会话")
    return [
        {
            "id": m.id,
            "senderId": m.sender_id,
            "senderName": m.sender_name,
            "content": m.content,
            "type": m.msg_type,
            "time": m.created_at.strftime("%Y-%m-%d %H:%M") if m.created_at else "",
            "isMine": m.sender_id == user.id,
        }
        for m in session.messages
    ]


@router.post("/sessions/{session_id}/messages", status_code=201)
def send_message(
    session_id: int,
    body: MessageIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    session = db.get(TalkSession, session_id)
    if session is None:
        raise HTTPException(404, "会话不存在")
    if not _session_participant(session, user):
        raise HTTPException(403, "无权在该会话发言")
    if session.status != "chatting":
        raise HTTPException(409, "会话已结束，无法发送消息")
    msg = Message(session_id=session_id, sender_id=user.id, sender_name=user.name, content=body.content, msg_type=body.msg_type)
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return {
        "id": msg.id,
        "senderId": msg.sender_id,
        "senderName": msg.sender_name,
        "content": msg.content,
        "type": msg.msg_type,
        "time": msg.created_at.strftime("%Y-%m-%d %H:%M") if msg.created_at else "",
        "isMine": True,
    }


@router.post("/sessions/{session_id}/status")
def update_session_status(
    session_id: int,
    body: SessionStatusIn,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    session = db.get(TalkSession, session_id)
    if session is None:
        raise HTTPException(404, "会话不存在")
    if not _session_participant(session, user):
        raise HTTPException(403, "无权操作该会话")
    if session.status != "chatting":
        raise HTTPException(409, "会话已结束")
    session.status = body.status
    intent = session.intent
    demand = session.intent.demand
    project = None
    if body.status == "cooperated":
        intent.status = "cooperated"
        project = Project(
            session_id=session.id,
            title=demand.title,
            partner=session.party_a if intent.receiver_id == user.id else session.party_b,
            type=demand.type,
            status="in_progress",
            start_date=datetime.now().strftime("%Y-%m-%d"),
            progress=0,
            owner_id=intent.receiver_id,
        )
        db.add(project)
        db.add(AuditLog(actor=user.name, action="达成合作", target=demand.title))
        other = intent.sender_id if intent.receiver_id == user.id else intent.receiver_id
        notify(db, other, "合作达成", f"【{demand.title}】已达成合作",
               "双方已确认合作，项目已生成。", sender=demand.org)
    else:
        intent.status = "terminated"
        db.add(AuditLog(actor=user.name, action="终止洽谈", target=demand.title))
        other = intent.sender_id if intent.receiver_id == user.id else intent.receiver_id
        notify(db, other, "洽谈终止", f"【{demand.title}】洽谈已终止", sender=demand.org)
    _derive_demand_status(db, demand)
    db.commit()
    out = _session_out(db, session)
    out["demandStatus"] = demand.status
    if project:
        out["projectId"] = project.id
    return out


@router.get("/projects")
def list_projects(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if user.role == "admin":
        stmt = select(Project)
    else:
        stmt = (
            select(Project)
            .join(TalkSession, Project.session_id == TalkSession.id, isouter=True)
            .join(Intent, TalkSession.intent_id == Intent.id, isouter=True)
            .where(
                (Project.owner_id == user.id)
                | (Intent.sender_id == user.id)
                | (Intent.receiver_id == user.id)
            )
        )
    projects = db.scalars(stmt.order_by(Project.id.desc())).unique().all()
    status_label = {"in_progress": "洽谈中", "signing": "签约中", "completed": "已落地", "terminated": "已终止"}
    return [
        {
            "id": p.id,
            "title": p.title,
            "partner": p.partner,
            "type": p.type,
            "status": status_label.get(p.status, p.status),
            "statusCode": p.status,
            "startDate": p.start_date,
            "progress": p.progress,
        }
        for p in projects
    ]
