"""供需（Demand）路由：发布、审核、状态流转、列表查询。"""
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import get_current_user_optional, require_admin, require_roles
from ..models import AuditLog, Demand, Intent, User
from ..routers.notifications import notify
from ..schemas import DemandIn, DemandPatch, ReviewRequest, demand_out

router = APIRouter(prefix="/demands", tags=["demands"])

ACTIVE_INTENT_STATUS = ("pending", "accepted", "chatting")


def _intent_counts(db: Session, demand_ids: list[int]) -> dict[int, int]:
    if not demand_ids:
        return {}
    rows = db.execute(
        select(Intent.demand_id, func.count()).where(Intent.demand_id.in_(demand_ids)).group_by(Intent.demand_id)
    ).all()
    return {r[0]: r[1] for r in rows}


def _serialize_list(db: Session, demands: list[Demand], user: User | None) -> list[dict]:
    counts = _intent_counts(db, [d.id for d in demands])
    my_intent_demand_ids: set[int] = set()
    if user is not None:
        my_intent_demand_ids = set(
            db.scalars(
                select(Intent.demand_id).where(
                    Intent.sender_id == user.id, Intent.status.in_(ACTIVE_INTENT_STATUS)
                )
            ).all()
        )
    out = []
    for d in demands:
        item = demand_out(d, intent_count=counts.get(d.id, 0))
        item["我方已洽谈"] = d.id in my_intent_demand_ids
        out.append(item)
    return out


@router.get("")
def list_demands(
    source: str | None = Query(None, description="school/enterprise"),
    is_supply: bool | None = Query(None, description="False=需求 True=供给"),
    status: str | None = None,
    keyword: str | None = None,
    type: str | None = None,
    mine: bool = False,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user_optional),
):
    stmt = select(Demand)
    if mine:
        if user is None:
            raise HTTPException(401, "未登录")
        stmt = stmt.where(Demand.publisher_id == user.id)
    else:
        # 公共大厅默认只展示对外可见的状态
        if status is None:
            stmt = stmt.where(Demand.status.in_(("recruiting", "negotiating", "completed", "closed")))
    if source:
        stmt = stmt.where(Demand.source == source)
    if is_supply is not None:
        stmt = stmt.where(Demand.is_supply == is_supply)
    if status:
        stmt = stmt.where(Demand.status == status)
    if type:
        stmt = stmt.where(Demand.type == type)
    if keyword:
        like = f"%{keyword}%"
        stmt = stmt.where(or_(Demand.title.like(like), Demand.intro.like(like), Demand.org.like(like)))
    demands = db.scalars(stmt.order_by(Demand.id.desc())).all()
    return _serialize_list(db, list(demands), user)


@router.post("", status_code=201)
def create_demand(
    body: DemandIn,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("enterprise", "school")),
):
    demand = Demand(
        title=body.title,
        source=body.source,
        is_supply=body.is_supply,
        org=body.org or (user.enterprise.name if user.enterprise else user.department or user.name),
        org_type=body.org_type or ("校友企业" if user.role == "enterprise" else "高校院系"),
        contact=body.contact or user.name,
        contact_role=body.contact_role,
        type=body.type,
        tags=body.tags,
        budget=body.budget,
        budget_note=body.budget_note,
        deadline=body.deadline,
        intro=body.intro,
        publisher_id=user.id,
        publish_time=datetime.now().strftime("%Y-%m-%d"),
        # 企业已认证主体发布即生效；校方需求进入平台审核
        status=("recruiting" if user.role == "enterprise" else "reviewing") if body.submit else "draft",
    )
    db.add(demand)
    db.add(AuditLog(actor=user.name, action="发布供需", target=body.title, detail=f"状态: {demand.status}"))
    db.commit()
    db.refresh(demand)
    return demand_out(demand)


@router.get("/{demand_id}")
def get_demand(
    demand_id: int,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_current_user_optional),
):
    demand = db.get(Demand, demand_id)
    if demand is None:
        raise HTTPException(404, "需求不存在")
    demand.views += 1
    db.commit()
    return _serialize_list(db, [demand], user)[0]


@router.patch("/{demand_id}")
def update_demand(
    demand_id: int,
    body: DemandPatch,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("enterprise", "school")),
):
    demand = db.get(Demand, demand_id)
    if demand is None:
        raise HTTPException(404, "需求不存在")
    if demand.publisher_id != user.id:
        raise HTTPException(403, "仅发布人可编辑")
    if demand.status not in ("draft", "rejected"):
        raise HTTPException(409, "当前状态不可编辑，仅草稿/已驳回可修改")
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(demand, field, value)
    db.commit()
    return demand_out(demand)


@router.post("/{demand_id}/submit")
def submit_demand(
    demand_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("enterprise", "school")),
):
    demand = db.get(Demand, demand_id)
    if demand is None or demand.publisher_id != user.id:
        raise HTTPException(404, "需求不存在")
    if demand.status not in ("draft", "rejected"):
        raise HTTPException(409, "当前状态不可提交审核")
    demand.status = "recruiting" if user.role == "enterprise" else "reviewing"
    demand.reject_reason = ""  # 重新提交时清空驳回原因
    db.commit()
    return demand_out(demand)


@router.post("/{demand_id}/withdraw")
def withdraw_demand(
    demand_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("enterprise", "school")),
):
    """撤回审核：审核中 → 草稿（仅发布人）"""
    demand = db.get(Demand, demand_id)
    if demand is None or demand.publisher_id != user.id:
        raise HTTPException(404, "需求不存在")
    if demand.status != "reviewing":
        raise HTTPException(409, "仅审核中的需求可撤回")
    demand.status = "draft"
    db.commit()
    return demand_out(demand)


@router.post("/{demand_id}/review")
def review_demand(
    demand_id: int,
    body: ReviewRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_admin),
):
    demand = db.get(Demand, demand_id)
    if demand is None:
        raise HTTPException(404, "需求不存在")
    if demand.status != "reviewing":
        raise HTTPException(409, "该需求不在审核中")
    demand.status = "recruiting" if body.approve else "rejected"
    demand.reject_reason = "" if body.approve else body.reason
    if demand.publisher_id:
        kind = "供给" if demand.is_supply else "需求"
        notify(
            db, demand.publisher_id, "需求审核",
            f"【{demand.title}】审核{'已通过' if body.approve else '未通过'}",
            desc=(f"您发布的{kind}「{demand.title}」已通过审核，现已上线招募。" if body.approve
                  else f"审核未通过，原因：{body.reason or '信息不完整'}，请修改后重新提交。"),
            action="查看需求" if body.approve else "编辑需求",
            action_link="/user/match" if demand.source == "enterprise" else "/school/match",
        )
    db.add(
        AuditLog(
            actor=admin.name,
            action="审核供需",
            target=demand.title,
            detail="通过" if body.approve else f"驳回: {body.reason}",
        )
    )
    db.commit()
    return demand_out(demand)


@router.post("/{demand_id}/close")
def close_demand(
    demand_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("enterprise", "school", "admin")),
):
    demand = db.get(Demand, demand_id)
    if demand is None:
        raise HTTPException(404, "需求不存在")
    if user.role != "admin" and demand.publisher_id != user.id:
        raise HTTPException(403, "仅发布人或管理员可关闭")
    if demand.status in ("completed", "closed"):
        raise HTTPException(409, "需求已结束")
    demand.status = "closed"
    db.commit()
    return demand_out(demand)


@router.delete("/{demand_id}", status_code=204)
def delete_demand(
    demand_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles("enterprise", "school", "admin")),
):
    demand = db.get(Demand, demand_id)
    if demand is None:
        raise HTTPException(404, "需求不存在")
    if user.role != "admin" and demand.publisher_id != user.id:
        raise HTTPException(403, "仅发布人或管理员可删除")
    if demand.status not in ("draft", "rejected") and user.role != "admin":
        raise HTTPException(409, "仅草稿/已驳回可删除")
    db.delete(demand)
    db.commit()
