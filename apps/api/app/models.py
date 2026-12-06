"""SQLAlchemy models for the 云校联 platform domain."""
from datetime import datetime

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .db import Base


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), onupdate=func.now()
    )


class User(TimestampMixin, Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    account: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(256))
    name: Mapped[str] = mapped_column(String(64))
    # enterprise = 校友/企业用户端, school = 高校院系端, admin = 平台管理端
    role: Mapped[str] = mapped_column(String(16), index=True)
    info: Mapped[str] = mapped_column(String(256), default="")
    department: Mapped[str] = mapped_column(String(64), default="")
    graduation_year: Mapped[str] = mapped_column(String(16), default="")
    phone: Mapped[str] = mapped_column(String(32), default="")
    email: Mapped[str] = mapped_column(String(128), default="")
    # 企业入驻状态: none / reviewing / approved / rejected
    enterprise_status: Mapped[str] = mapped_column(String(16), default="none")
    # 院系入驻状态: none / reviewing / approved / rejected
    school_status: Mapped[str] = mapped_column(String(16), default="none")
    enterprise_id: Mapped[int | None] = mapped_column(ForeignKey("enterprises.id"), nullable=True)
    institution_id: Mapped[int | None] = mapped_column(ForeignKey("institutions.id"), nullable=True)

    enterprise: Mapped["Enterprise | None"] = relationship(foreign_keys=[enterprise_id])
    institution: Mapped["Institution | None"] = relationship()


class Enterprise(TimestampMixin, Base):
    __tablename__ = "enterprises"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(128), unique=True, index=True)
    credit_code: Mapped[str] = mapped_column(String(32), default="")  # 统一社会信用代码
    industry: Mapped[str] = mapped_column(String(64), default="")
    scale: Mapped[str] = mapped_column(String(32), default="")  # 初创/中小/大型/上市
    cert_level: Mapped[str] = mapped_column(String(16), default="basic")  # basic/standard/advanced
    status: Mapped[str] = mapped_column(String(16), default="reviewing", index=True)
    contact_person: Mapped[str] = mapped_column(String(64), default="")
    contact_phone: Mapped[str] = mapped_column(String(32), default="")
    type_tag: Mapped[str] = mapped_column(String(32), default="初创小微")  # 初创小微/专精特新/拟上市/上市
    alumni_year: Mapped[str] = mapped_column(String(16), default="")
    alumni_major: Mapped[str] = mapped_column(String(64), default="")
    reviewer: Mapped[str] = mapped_column(String(64), default="")
    intro: Mapped[str] = mapped_column(Text, default="")
    reject_reason: Mapped[str] = mapped_column(String(256), default="")
    owner_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)


class Institution(TimestampMixin, Base):
    """高校院系 / 科研机构。"""

    __tablename__ = "institutions"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(128), unique=True, index=True)
    category: Mapped[str] = mapped_column(String(32), default="学院")  # 学院/实验室/课题组
    contact: Mapped[str] = mapped_column(String(64), default="")
    status: Mapped[str] = mapped_column(String(16), default="approved", index=True)
    intro: Mapped[str] = mapped_column(Text, default="")


class Demand(TimestampMixin, Base):
    """供需条目（校方需求 / 企业需求 / 企业供给）。"""

    __tablename__ = "demands"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(200), index=True)
    source: Mapped[str] = mapped_column(String(16), index=True)  # school / enterprise
    is_supply: Mapped[bool] = mapped_column(Boolean, default=False, index=True)  # False=需求 True=供给
    org: Mapped[str] = mapped_column(String(128))
    org_type: Mapped[str] = mapped_column(String(32), default="")
    contact: Mapped[str] = mapped_column(String(64), default="")
    contact_role: Mapped[str] = mapped_column(String(64), default="")
    type: Mapped[str] = mapped_column(String(32), index=True)  # 技术攻关/人才招聘/...
    tags: Mapped[list] = mapped_column(JSON, default=list)
    budget: Mapped[str] = mapped_column(String(64), default="面议")
    budget_note: Mapped[str] = mapped_column(String(256), default="")
    deadline: Mapped[str] = mapped_column(String(32), default="")
    # draft/reviewing/recruiting/negotiating/completed/closed/rejected
    status: Mapped[str] = mapped_column(String(16), default="reviewing", index=True)
    intro: Mapped[str] = mapped_column(Text, default="")
    publish_time: Mapped[str] = mapped_column(String(32), default="")
    views: Mapped[int] = mapped_column(Integer, default=0)
    matched: Mapped[bool] = mapped_column(Boolean, default=False)
    reject_reason: Mapped[str] = mapped_column(String(256), default="")
    publisher_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)

    publisher: Mapped["User | None"] = relationship()


class Intent(TimestampMixin, Base):
    """洽谈意向。"""

    __tablename__ = "intents"

    id: Mapped[int] = mapped_column(primary_key=True)
    demand_id: Mapped[int] = mapped_column(ForeignKey("demands.id"), index=True)
    sender_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    receiver_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)
    target_org: Mapped[str] = mapped_column(String(128), default="")
    target_contact: Mapped[str] = mapped_column(String(64), default="")
    target_role: Mapped[str] = mapped_column(String(64), default="")
    message: Mapped[str] = mapped_column(Text, default="")
    # pending/accepted/rejected/chatting/cooperated/terminated
    status: Mapped[str] = mapped_column(String(16), default="pending", index=True)
    unread: Mapped[bool] = mapped_column(Boolean, default=True)

    demand: Mapped["Demand"] = relationship()
    sender: Mapped["User"] = relationship(foreign_keys=[sender_id])
    receiver: Mapped["User | None"] = relationship(foreign_keys=[receiver_id])


class TalkSession(TimestampMixin, Base):
    """洽谈会话（意向被同意后生成）。"""

    __tablename__ = "sessions"

    id: Mapped[int] = mapped_column(primary_key=True)
    intent_id: Mapped[int] = mapped_column(ForeignKey("intents.id"), unique=True)
    demand_id: Mapped[int | None] = mapped_column(ForeignKey("demands.id"), nullable=True)
    title: Mapped[str] = mapped_column(String(200))
    party_a: Mapped[str] = mapped_column(String(128), default="")
    party_b: Mapped[str] = mapped_column(String(128), default="")
    # chatting / cooperated / terminated
    status: Mapped[str] = mapped_column(String(16), default="chatting", index=True)

    intent: Mapped["Intent"] = relationship()
    messages: Mapped[list["Message"]] = relationship(
        back_populates="session", order_by="Message.id", cascade="all, delete-orphan"
    )


class Message(Base):
    __tablename__ = "messages"

    id: Mapped[int] = mapped_column(primary_key=True)
    session_id: Mapped[int] = mapped_column(ForeignKey("sessions.id"), index=True)
    sender_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    sender_name: Mapped[str] = mapped_column(String(64), default="")
    content: Mapped[str] = mapped_column(Text)
    msg_type: Mapped[str] = mapped_column(String(16), default="text")  # text / file / system
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    session: Mapped["TalkSession"] = relationship(back_populates="messages")


class Project(TimestampMixin, Base):
    """合作项目。"""

    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(primary_key=True)
    session_id: Mapped[int | None] = mapped_column(ForeignKey("sessions.id"), nullable=True)
    title: Mapped[str] = mapped_column(String(200))
    partner: Mapped[str] = mapped_column(String(128), default="")
    type: Mapped[str] = mapped_column(String(32), default="")
    # in_progress / signing / completed / terminated
    status: Mapped[str] = mapped_column(String(16), default="in_progress", index=True)
    start_date: Mapped[str] = mapped_column(String(32), default="")
    progress: Mapped[int] = mapped_column(Integer, default=0)
    owner_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)


class Talent(TimestampMixin, Base):
    """人才库 / 简历。"""

    __tablename__ = "talents"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(64))
    major: Mapped[str] = mapped_column(String(64), default="")
    grade: Mapped[str] = mapped_column(String(32), default="")
    gpa: Mapped[str] = mapped_column(String(16), default="")
    skills: Mapped[list] = mapped_column(JSON, default=list)
    expect_position: Mapped[str] = mapped_column(String(64), default="")
    expect_city: Mapped[str] = mapped_column(String(32), default="")
    status: Mapped[str] = mapped_column(String(16), default="pending", index=True)
    match_score: Mapped[int] = mapped_column(Integer, default=0)
    source: Mapped[str] = mapped_column(String(32), default="")
    projects: Mapped[int] = mapped_column(Integer, default=0)
    awards: Mapped[str] = mapped_column(String(128), default="")
    intro: Mapped[str] = mapped_column(Text, default="")
    review_status: Mapped[str] = mapped_column(String(16), default="approved", index=True)


class Professor(TimestampMixin, Base):
    """产业教授（企业专家）。"""

    __tablename__ = "professors"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(64))
    title: Mapped[str] = mapped_column(String(64), default="")
    company: Mapped[str] = mapped_column(String(128), default="")
    industry: Mapped[str] = mapped_column(String(64), default="")
    field: Mapped[str] = mapped_column(String(64), default="")
    experience: Mapped[str] = mapped_column(String(16), default="")
    education: Mapped[str] = mapped_column(String(16), default="")
    status: Mapped[str] = mapped_column(String(16), default="active", index=True)
    courses: Mapped[list] = mapped_column(JSON, default=list)
    students: Mapped[int] = mapped_column(Integer, default=0)
    achievements: Mapped[list] = mapped_column(JSON, default=list)
    school: Mapped[str] = mapped_column(String(64), default="")
    hire_date: Mapped[str] = mapped_column(String(16), default="")
    review_status: Mapped[str] = mapped_column(String(16), default="approved", index=True)


class ProfessorNeed(TimestampMixin, Base):
    """产业教授聘任需求。"""

    __tablename__ = "professor_needs"

    id: Mapped[int] = mapped_column(primary_key=True)
    school: Mapped[str] = mapped_column(String(64), default="")
    department: Mapped[str] = mapped_column(String(64), default="")
    course: Mapped[str] = mapped_column(String(128))
    type: Mapped[str] = mapped_column(String(16), default="part_time")  # part_time/visiting/fulltime
    requirements: Mapped[str] = mapped_column(Text, default="")
    deadline: Mapped[str] = mapped_column(String(32), default="")
    status: Mapped[str] = mapped_column(String(16), default="recruiting", index=True)
    applicants: Mapped[int] = mapped_column(Integer, default=0)
    review_status: Mapped[str] = mapped_column(String(16), default="approved", index=True)


class Course(TimestampMixin, Base):
    """产业教授授课记录。"""

    __tablename__ = "courses"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(128))
    professor: Mapped[str] = mapped_column(String(64), default="")
    company: Mapped[str] = mapped_column(String(128), default="")
    students: Mapped[int] = mapped_column(Integer, default=0)
    hours: Mapped[int] = mapped_column(Integer, default=0)
    semester: Mapped[str] = mapped_column(String(16), default="")
    mode: Mapped[str] = mapped_column(String(32), default="")
    evaluation: Mapped[str] = mapped_column(String(8), default="")
    review_status: Mapped[str] = mapped_column(String(16), default="approved", index=True)


class Patent(TimestampMixin, Base):
    __tablename__ = "patents"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    type: Mapped[str] = mapped_column(String(16), default="invention")  # invention/utility/design
    category: Mapped[str] = mapped_column(String(32), default="")
    school: Mapped[str] = mapped_column(String(64), default="")
    department: Mapped[str] = mapped_column(String(64), default="")
    inventor: Mapped[str] = mapped_column(String(64), default="")
    status: Mapped[str] = mapped_column(String(16), default="authorized", index=True)  # authorized/pending/public
    apply_date: Mapped[str] = mapped_column(String(16), default="")
    patent_no: Mapped[str] = mapped_column(String(64), default="")
    abstract: Mapped[str] = mapped_column(Text, default="")
    value: Mapped[str] = mapped_column(String(8), default="中")  # 极高/高/中/低
    tags: Mapped[list] = mapped_column(JSON, default=list)
    views: Mapped[int] = mapped_column(Integer, default=0)
    intents: Mapped[int] = mapped_column(Integer, default=0)
    is_cooperation: Mapped[bool] = mapped_column(Boolean, default=False)
    price: Mapped[str] = mapped_column(String(64), default="面议")
    review_status: Mapped[str] = mapped_column(String(16), default="approved", index=True)


class ResearchProject(TimestampMixin, Base):
    """科研课题 / 科研项目。"""

    __tablename__ = "research_projects"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(200))
    category: Mapped[str] = mapped_column(String(32), default="")
    school: Mapped[str] = mapped_column(String(64), default="")
    team: Mapped[str] = mapped_column(String(64), default="")
    leader: Mapped[str] = mapped_column(String(64), default="")
    budget: Mapped[str] = mapped_column(String(64), default="")
    progress: Mapped[int] = mapped_column(Integer, default=0)
    status: Mapped[str] = mapped_column(String(16), default="recruiting", index=True)  # recruiting/in_progress/completed
    start_date: Mapped[str] = mapped_column(String(16), default="")
    end_date: Mapped[str] = mapped_column(String(16), default="")
    partners: Mapped[int] = mapped_column(Integer, default=0)
    outputs: Mapped[str] = mapped_column(String(128), default="")
    tags: Mapped[list] = mapped_column(JSON, default=list)
    intro: Mapped[str] = mapped_column(Text, default="")
    review_status: Mapped[str] = mapped_column(String(16), default="approved", index=True)


class Job(TimestampMixin, Base):
    """招聘岗位。"""

    __tablename__ = "jobs"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(128))
    type: Mapped[str] = mapped_column(String(16), default="fulltime")  # internship/fulltime
    department: Mapped[str] = mapped_column(String(64), default="")
    company: Mapped[str] = mapped_column(String(128), default="")
    location: Mapped[str] = mapped_column(String(32), default="")
    salary: Mapped[str] = mapped_column(String(32), default="")
    applicants: Mapped[int] = mapped_column(Integer, default=0)
    status: Mapped[str] = mapped_column(String(16), default="active", index=True)  # active/paused/closed
    publish_date: Mapped[str] = mapped_column(String(16), default="")
    deadline: Mapped[str] = mapped_column(String(16), default="")
    views: Mapped[int] = mapped_column(Integer, default=0)
    source: Mapped[str] = mapped_column(String(32), default="")
    review_status: Mapped[str] = mapped_column(String(16), default="approved", index=True)


class Equipment(TimestampMixin, Base):
    """科研设备共享。"""

    __tablename__ = "equipment"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(128))
    model: Mapped[str] = mapped_column(String(64), default="")
    lab: Mapped[str] = mapped_column(String(64), default="")
    status: Mapped[str] = mapped_column(String(16), default="available", index=True)  # available/busy/maintenance
    price: Mapped[str] = mapped_column(String(32), default="")
    specs: Mapped[list] = mapped_column(JSON, default=list)
    bookings: Mapped[int] = mapped_column(Integer, default=0)
    school: Mapped[str] = mapped_column(String(64), default="")
    review_status: Mapped[str] = mapped_column(String(16), default="approved", index=True)


class TrainingProgram(TimestampMixin, Base):
    """定向培养项目。"""

    __tablename__ = "training_programs"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(128))
    company: Mapped[str] = mapped_column(String(128), default="")
    department: Mapped[str] = mapped_column(String(64), default="")
    students: Mapped[int] = mapped_column(Integer, default=0)
    status: Mapped[str] = mapped_column(String(16), default="进行中", index=True)
    start_date: Mapped[str] = mapped_column(String(16), default="")
    end_date: Mapped[str] = mapped_column(String(16), default="")
    completion_rate: Mapped[int] = mapped_column(Integer, default=0)
    placement_rate: Mapped[int] = mapped_column(Integer, default=0)
    tags: Mapped[list] = mapped_column(JSON, default=list)
    school: Mapped[str] = mapped_column(String(64), default="")
    review_status: Mapped[str] = mapped_column(String(16), default="approved", index=True)


class Notification(TimestampMixin, Base):
    """站内通知（校方消息中心等）。"""

    __tablename__ = "notifications"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)
    type: Mapped[str] = mapped_column(String(32), default="系统通知")
    title: Mapped[str] = mapped_column(String(200))
    desc: Mapped[str] = mapped_column(Text, default="")
    status: Mapped[str] = mapped_column(String(16), default="unread", index=True)  # unread/read/archived
    sender: Mapped[str] = mapped_column(String(128), default="云校联平台")
    action: Mapped[str] = mapped_column(String(32), default="")
    action_link: Mapped[str] = mapped_column(String(64), default="")


class DataAsset(TimestampMixin, Base):
    __tablename__ = "data_assets"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(128), index=True)
    category: Mapped[str] = mapped_column(String(64), default="")
    # public / internal / secret  —— 公开 / 内部 / 涉密
    level: Mapped[str] = mapped_column(String(16), default="internal", index=True)
    owner: Mapped[str] = mapped_column(String(128), default="")
    format: Mapped[str] = mapped_column(String(32), default="")
    record_count: Mapped[int] = mapped_column(Integer, default=0)
    masking_rule: Mapped[str] = mapped_column(String(128), default="")
    description: Mapped[str] = mapped_column(Text, default="")
    status: Mapped[str] = mapped_column(String(16), default="active", index=True)


class AssetAuthorization(TimestampMixin, Base):
    __tablename__ = "asset_authorizations"

    id: Mapped[int] = mapped_column(primary_key=True)
    asset_id: Mapped[int] = mapped_column(ForeignKey("data_assets.id"), index=True)
    grantee: Mapped[str] = mapped_column(String(128))
    scope: Mapped[str] = mapped_column(String(128), default="只读")
    status: Mapped[str] = mapped_column(String(16), default="active", index=True)
    expire_at: Mapped[str] = mapped_column(String(32), default="")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[int] = mapped_column(primary_key=True)
    actor: Mapped[str] = mapped_column(String(64), default="")
    action: Mapped[str] = mapped_column(String(64))
    target: Mapped[str] = mapped_column(String(200), default="")
    detail: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now(), index=True)
