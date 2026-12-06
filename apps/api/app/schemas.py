"""Pydantic schemas (request/response)."""
from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field


# ── Auth ──────────────────────────────────────────────────────────────
class LoginRequest(BaseModel):
    account: str
    password: str
    role: Literal["user", "school", "admin"] = "user"


class RegisterRequest(BaseModel):
    account: str
    password: str = Field(min_length=6)
    name: str
    role: Literal["user", "school"] = "user"
    department: str = ""
    graduation_year: str = ""
    phone: str = ""
    email: str = ""


class UserOut(BaseModel):
    id: int
    account: str
    name: str
    role: str
    info: str
    department: str
    enterprise_status: str
    school_status: str
    enterprise_id: int | None
    institution_id: int | None

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    token: str
    user: UserOut


# ── Enterprise / Institution ─────────────────────────────────────────
class EnterpriseIn(BaseModel):
    name: str
    credit_code: str = ""
    industry: str = ""
    scale: str = ""
    contact_person: str = ""
    contact_phone: str = ""
    intro: str = ""


class ReviewRequest(BaseModel):
    approve: bool
    reason: str = ""


# ── Demand ────────────────────────────────────────────────────────────
class DemandIn(BaseModel):
    title: str
    source: Literal["school", "enterprise"] = "enterprise"
    is_supply: bool = False
    org: str = ""
    org_type: str = ""
    contact: str = ""
    contact_role: str = ""
    type: str = "技术攻关"
    tags: list[str] = []
    budget: str = "面议"
    budget_note: str = ""
    deadline: str = ""
    intro: str = ""
    submit: bool = True  # True → reviewing, False → draft


class DemandPatch(BaseModel):
    title: str | None = None
    type: str | None = None
    tags: list[str] | None = None
    budget: str | None = None
    budget_note: str | None = None
    deadline: str | None = None
    intro: str | None = None
    contact: str | None = None
    contact_role: str | None = None


def demand_out(d, current_user_id: int | None = None, intent_count: int = 0) -> dict[str, Any]:
    """Serialize a Demand using the exact field names the frontend expects."""
    return {
        "id": d.id,
        "title": d.title,
        "org": d.org,
        "orgType": d.org_type,
        "contact": d.contact,
        "contactRole": d.contact_role,
        "type": d.type,
        "tags": d.tags or [],
        "budget": d.budget,
        "budgetNote": d.budget_note,
        "deadline": d.deadline,
        "status": d.status,
        "intro": d.intro,
        "publishTime": d.publish_time,
        "对接企业数": intent_count,
        "我方已洽谈": False,
        "isSupply": d.is_supply or None,
        "matched": d.matched,
        "views": d.views,
        "source": d.source,
        "publisherId": d.publisher_id,
        "rejectReason": d.reject_reason,
    }


# ── Intent / Session / Project ───────────────────────────────────────
class IntentIn(BaseModel):
    demand_id: int
    message: str = ""


class IntentResponseIn(BaseModel):
    accept: bool


class MessageIn(BaseModel):
    content: str
    msg_type: str = "text"


class SessionStatusIn(BaseModel):
    status: Literal["cooperated", "terminated"]


# ── Resources ─────────────────────────────────────────────────────────
class TalentIn(BaseModel):
    name: str
    title: str = ""
    org: str = ""
    field: str = ""
    tags: list[str] = []
    intro: str = ""


class ProfessorIn(BaseModel):
    name: str
    title: str = ""
    org: str = ""
    research_area: str = ""
    achievements: str = ""


class PatentIn(BaseModel):
    title: str
    patent_no: str = ""
    org: str = ""
    inventor: str = ""
    category: str = "发明专利"
    price: str = "面议"
    intro: str = ""


class ResearchIn(BaseModel):
    title: str
    org: str = ""
    leader: str = ""
    field: str = ""
    budget: str = ""
    intro: str = ""


# ── Data assets ───────────────────────────────────────────────────────
class DataAssetIn(BaseModel):
    name: str
    category: str = ""
    level: Literal["public", "internal", "secret"] = "internal"
    owner: str = ""
    format: str = ""
    record_count: int = 0
    masking_rule: str = ""
    description: str = ""


class AuthorizeIn(BaseModel):
    grantee: str
    scope: str = "只读"
    expire_at: str = ""


# ── Audit ─────────────────────────────────────────────────────────────
class AuditLogOut(BaseModel):
    id: int
    actor: str
    action: str
    target: str
    detail: str
    created_at: datetime

    model_config = {"from_attributes": True}
