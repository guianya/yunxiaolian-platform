"""AI 智能匹配 —— 规则引擎实现。

说明：当前版本为基于「技术标签重合度 + 合作类型契合 + 供需方向互补」的规则评分，
接口形态与未来的模型化匹配服务保持一致，便于后续替换为向量检索/大模型方案。
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import get_current_user
from ..models import Demand, User

router = APIRouter(prefix="/match", tags=["match"])

def _score(demand: Demand, candidate: Demand) -> tuple[int, list[str]]:
    score = 40
    reasons: list[str] = []
    tags_a, tags_b = set(demand.tags or []), set(candidate.tags or [])
    overlap = tags_a & tags_b
    if overlap:
        score += min(40, 15 * len(overlap))
        reasons.append(f"技术标签契合（{'、'.join(sorted(overlap))}）")
    if demand.type == candidate.type:
        score += 15
        reasons.append("合作类型一致")
    if demand.source != candidate.source and demand.is_supply != candidate.is_supply:
        score += 5
        reasons.append("供需方向互补")
    return min(score, 99), reasons


@router.get("/recommend/{demand_id}")
def recommend(demand_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    demand = db.get(Demand, demand_id)
    if demand is None:
        raise HTTPException(404, "需求不存在")
    if demand.status not in ("recruiting", "negotiating"):
        raise HTTPException(409, "仅招募中的需求可执行AI匹配")
    candidates = db.scalars(
        select(Demand).where(
            Demand.id != demand_id,
            Demand.status.in_(("recruiting", "negotiating")),
            # 互补匹配：对方主体 + 对方方向（需求↔供给）
            Demand.source != demand.source,
            Demand.is_supply != demand.is_supply,
        )
    ).all()
    scored = []
    for c in candidates:
        s, reasons = _score(demand, c)
        scored.append({
            "id": c.id,
            "title": c.title,
            "org": c.org,
            "orgType": c.org_type,
            "type": c.type,
            "tags": c.tags or [],
            "budget": c.budget,
            "score": s,
            "reasons": reasons,
        })
    scored.sort(key=lambda x: x["score"], reverse=True)
    return {"demandId": demand_id, "engine": "rule-based-v1", "results": scored[:5]}
