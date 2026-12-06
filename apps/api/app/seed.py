"""演示种子数据 —— 与前端演示版本的 mock 数据一致，数据库为空时自动写入。"""
from datetime import datetime, timedelta

from sqlalchemy import select, func
from sqlalchemy.orm import Session

from .models import (
    AuditLog, DataAsset, Demand, Enterprise, Institution, Intent, Message,
    Patent, Professor, Project, ResearchProject, Talent, TalkSession, User,
)
from .security import hash_password


def _dt(days_ago: int = 0, hour: int = 9, minute: int = 0) -> datetime:
    base = datetime.now() - timedelta(days=days_ago)
    return base.replace(hour=hour, minute=minute, second=0, microsecond=0)


def seed_if_empty(db: Session) -> None:
    if db.scalar(select(func.count()).select_from(User)):
        return

    pw = hash_password("123456")

    # ── 用户 ─────────────────────────────────────────────
    admin = User(account="admin", password_hash=hash_password("admin123"), name="平台管理员", role="admin", info="平台运营中心")
    zhangming = User(
        account="zhangming", password_hash=pw, name="张明", role="enterprise",
        info="2015届计算机学院 · 智云科技有限公司创始人", department="计算机学院",
        graduation_year="2015届", enterprise_status="approved",
    )
    lihua = User(
        account="new", password_hash=pw, name="李华", role="enterprise",
        info="2018届经济管理学院 · 校友", department="经济管理学院", graduation_year="2018届",
        enterprise_status="none",
    )
    wangfang = User(
        account="review", password_hash=pw, name="王芳", role="enterprise",
        info="2016届电子信息学院 · 待审核校友", department="电子信息学院", graduation_year="2016届",
        enterprise_status="reviewing",
    )
    wang_prof = User(
        account="school_wang", password_hash=pw, name="王教授", role="school",
        info="计算机学院 · AI实验室负责人", department="计算机学院", school_status="approved",
    )
    li_prof = User(
        account="school_new", password_hash=pw, name="李教授", role="school",
        info="经济管理学院 · 系主任", department="经济管理学院", school_status="reviewing",
    )
    db.add_all([admin, zhangming, lihua, wangfang, wang_prof, li_prof])
    db.flush()

    # ── 企业 ─────────────────────────────────────────────
    ent_data = [
        ("智云科技有限公司", "人工智能", "中小型", "advanced", "张明", "approved", zhangming.id),
        ("校友金融科技公司", "金融科技", "中小型", "standard", "陈总", "approved", None),
        ("智联物联科技有限公司", "物联网", "中小型", "standard", "刘总", "approved", None),
        ("蓝海数据服务有限公司", "云计算", "大型", "advanced", "李总", "approved", None),
        ("华讯通信技术有限公司", "通信技术", "大型", "advanced", "黄总", "approved", None),
        ("绿能动力科技", "新能源", "中小型", "basic", "林总", "approved", None),
        ("精工制造集团", "智能制造", "上市", "advanced", "吴总", "approved", None),
        ("视觉科技有限公司", "计算机视觉", "中小型", "standard", "郑总", "approved", None),
        ("新材股份有限公司", "新材料", "大型", "standard", "钱总", "approved", None),
        ("星辰生物医药公司", "生物医药", "中小型", "basic", "孙总", "approved", None),
        ("芳邻科技有限公司", "电子信息", "初创", "basic", "王芳", "reviewing", wangfang.id),
    ]
    enterprises = {}
    for name, industry, scale, cert, contact, status, owner in ent_data:
        e = Enterprise(
            name=name, industry=industry, scale=scale, cert_level=cert,
            status=status, contact_person=contact, owner_id=owner,
            intro=f"{name} —— 深耕{industry}领域的校友企业。",
        )
        db.add(e)
        enterprises[name] = e
    db.flush()
    zhangming.enterprise_id = enterprises["智云科技有限公司"].id
    wangfang.enterprise_id = enterprises["芳邻科技有限公司"].id

    # ── 院系 ─────────────────────────────────────────────
    inst_names = [
        ("计算机学院AI实验室", "实验室", "王教授"),
        ("计算机学院", "学院", "王教授"),
        ("材料科学与工程学院", "学院", "李教授"),
        ("经济管理学院", "学院", "张主任"),
        ("电子信息学院", "学院", "赵教授"),
        ("化工学院", "学院", "周院长"),
        ("化工学院新能源实验室", "实验室", "刘教授"),
        ("机械工程学院", "学院", "李院长"),
        ("自动化学院", "学院", "孙教授"),
    ]
    institutions = {}
    for name, category, contact in inst_names:
        i = Institution(name=name, category=category, contact=contact, status="approved")
        db.add(i)
        institutions[name] = i
    db.flush()
    wang_prof.institution_id = institutions["计算机学院AI实验室"].id

    # ── 供需 ─────────────────────────────────────────────
    # (id, title, source, is_supply, org, contact, contact_role, type, tags, budget, budget_note, deadline, status, intro, days_ago, views, publisher)
    D = [
        # 校方供给（学校向企业提供的资源/能力）
        (1, "计算机视觉算法研发合作", "school", True, "计算机学院AI实验室", "王教授", "实验室负责人", "技术攻关",
         ["AI", "视觉识别"], "50-80万", "分两期拨付，签约后付30%，验收后付70%", "2025-09-30", "recruiting",
         "寻求具有计算机视觉研发能力的企业合作，共同开发工业质检场景的视觉检测算法...", 14, 45, wang_prof.id),
        (2, "新型纳米材料联合研发", "school", True, "材料科学与工程学院", "李教授", "副院长", "联合研发",
         ["新材料", "纳米"], "100-200万", "校企各出资50%，知识产权共享", "2025-12-31", "negotiating",
         "联合开展纳米涂层材料在航空航天领域的应用研究，需企业方提供中试场地...", 17, 32, None),
        (4, "物联网传感器技术采购", "school", True, "电子信息学院", "赵教授", "课题组组长", "设备采购",
         ["IoT", "传感器"], "30-50万", "需包含3年质保和技术支持", "2025-08-30", "recruiting",
         "采购一批高精度工业级传感器用于实验室建设，要求支持LoRaWAN协议...", 13, 18, None),
        (5, "深度学习目标检测专利转让", "school", True, "计算机学院", "陈教授", "专利负责人", "知识产权转让",
         ["专利", "深度学习"], "20-50万", "一次性转让或分期授权", "2025-10-15", "recruiting",
         "转让基于深度学习的目标检测发明专利（已授权），适用于工业质检、安防监控等场景...", 10, 38, None),
        (9, "固态电池核心技术专利授权", "school", True, "化工学院新能源实验室", "刘教授", "实验室主任", "知识产权转让",
         ["专利", "固态电池"], "100-300万", "可独家或非独家授权", "2025-11-30", "recruiting",
         "授权固态电解质材料核心专利（已授权发明专利12项），适用于新能源汽车动力电池...", 8, 29, None),
        (10, "工业机器人智能控制联合研发", "school", True, "自动化学院", "孙教授", "系主任", "联合研发",
         ["工业机器人", "智能控制"], "80-150万", "企业提供测试场地，知识产权共享", "2025-12-15", "recruiting",
         "寻求制造企业合作，联合研发工业机器人智能控制系统，已有前期技术积累...", 6, 22, None),
        # 校方需求（学校向企业提出的需求）
        (3, "金融科技人才培养计划", "school", False, "经济管理学院", "张主任", "系主任", "人才招聘",
         ["金融科技", "人才"], "面议", "根据具体培养方案和人数协商", "2025-08-15", "closed",
         "面向校友金融科技企业定向培养复合型人才，企业提供实训基地...", 35, 67, None),
        (6, "新能源电池领域产业教授聘任", "school", False, "化工学院", "周院长", "院长", "产业教授聘任",
         ["产业教授", "新能源"], "面议", "按年度聘任费+项目绩效", "2025-09-01", "recruiting",
         "面向新能源电池企业招聘产业教授，参与研究生培养、课程建设和科研项目指导...", 11, 52, None),
        (7, "人工智能算法工程师定向培养", "school", False, "计算机学院", "王教授", "副院长", "人才招聘",
         ["AI", "算法"], "面议", "企业提供实训导师和项目案例", "2025-10-30", "recruiting",
         "面向头部科技企业定向培养AI算法人才，企业提供真实项目实训...", 7, 41, wang_prof.id),
        (8, "智能制造领域产业教授招聘", "school", False, "机械工程学院", "李院长", "院长", "产业教授聘任",
         ["产业教授", "智能制造"], "面议", "年薪+项目绩效", "2025-09-15", "recruiting",
         "招聘智能制造领域企业专家担任产业教授，参与专业建设和研究生指导...", 9, 35, None),
        # 企业需求
        (101, "智能风控系统技术攻关", "enterprise", False, "校友金融科技公司", "陈总", "CTO", "技术攻关",
         ["FinTech", "风控"], "80-120万", "可分阶段付款，优先选择有金融行业案例的团队", "2025-10-30", "recruiting",
         "寻求高校科研团队合作开发基于图神经网络的智能风控引擎...", 15, 28, None),
        (102, "AI算法工程师招聘", "enterprise", False, "智云科技有限公司", "张明", "创始人", "人才招聘",
         ["AI", "算法"], "面议", "年薪30-60万，视经验和能力而定", "2025-08-20", "negotiating",
         "招聘3-5名AI算法工程师，负责计算机视觉和自然语言处理项目...", 16, 56, zhangming.id),
        (103, "边缘计算平台开发外包", "enterprise", False, "智联物联科技有限公司", "刘总", "技术VP", "项目外包",
         ["边缘计算", "IoT"], "60-100万", "按里程碑付款，共4个阶段", "2025-11-30", "recruiting",
         "外包开发一套边缘计算管理平台，支持设备接入、数据预处理、远程运维...", 13, 15, None),
        (104, "智能制造领域产业教授聘任", "enterprise", False, "精工制造集团", "吴总", "人力资源总监", "产业教授聘任",
         ["产业教授", "智能制造"], "面议", "年薪制，具体面议", "2025-08-30", "recruiting",
         "招聘智能制造领域专家担任产业教授，参与企业技术攻关和人才培养...", 12, 29, None),
        (105, "图像处理算法专利采购", "enterprise", False, "视觉科技有限公司", "郑总", "CTO", "知识产权转让",
         ["专利", "图像处理"], "10-30万", "一次性采购", "2025-09-20", "recruiting",
         "寻求采购图像增强、目标识别相关专利，用于产品技术升级...", 11, 21, None),
        # 企业供给
        (201, "AI视觉算法能力对外输出", "enterprise", True, "智云科技有限公司", "张明", "创始人", "技术攻关",
         ["AI", "视觉识别"], "30-80万/项目", "根据项目复杂度和周期协商报价", "长期有效", "recruiting",
         "本公司具备成熟的工业视觉检测算法，可对外提供技术授权、定制开发、联合攻关等合作方式...", 24, 89, zhangming.id),
        (202, "云计算资源与算力共享", "enterprise", True, "蓝海数据服务有限公司", "李总", "CEO", "联合研发",
         ["云计算", "大数据"], "按使用量计费", "校友企业享受8折优惠", "长期有效", "negotiating",
         "提供GPU算力租赁、云存储、大数据处理平台等基础设施服务...", 27, 42, None),
        (203, "5G通信核心专利授权", "enterprise", True, "华讯通信技术有限公司", "黄总", "知识产权总监", "知识产权转让",
         ["专利", "5G通信"], "按授权范围计费", "可独家或非独家授权", "长期有效", "recruiting",
         "拥有5G通信领域核心专利池，可对外提供专利授权和技术转让服务...", 20, 35, None),
        (204, "新能源汽车电池专家授课", "enterprise", True, "绿能动力科技", "林总", "技术总监", "产业教授聘任",
         ["产业教授", "新能源"], "面议", "按课时或项目合作", "2025-12-31", "recruiting",
         "公司首席科学家可作为产业教授参与高校教学科研，提供电池技术前沿课程...", 15, 27, None),
        # 张明（演示账号）发布的其他需求
        (301, "AI视觉算法合作", "enterprise", False, "智云科技有限公司", "张明", "创始人", "技术攻关",
         ["AI", "视觉识别"], "50-80万", "", "2025-09-15", "negotiating",
         "寻求与计算机学院合作开发工业质检算法", 14, 23, zhangming.id),
        (302, "物联网平台开发", "enterprise", False, "智云科技有限公司", "张明", "创始人", "项目外包",
         ["IoT", "边缘计算"], "60-100万", "", "2025-11-30", "negotiating",
         "外包开发物联网管理平台", 15, 15, zhangming.id),
        (303, "金融科技人才培养", "enterprise", False, "智云科技有限公司", "张明", "创始人", "人才招聘",
         ["金融科技", "人才"], "面议", "", "2025-08-20", "recruiting",
         "定向培养金融科技复合型人才，提供实训基地", 11, 8, zhangming.id),
    ]
    demands = {}
    for (did, title, source, is_supply, org, contact, crole, dtype, tags, budget, bnote,
         deadline, status, intro, days_ago, views, pub) in D:
        d = Demand(
            id=did, title=title, source=source, is_supply=is_supply, org=org,
            org_type="校友企业" if source == "enterprise" else "高校院系",
            contact=contact, contact_role=crole, type=dtype, tags=tags, budget=budget,
            budget_note=bnote, deadline=deadline, status=status, intro=intro,
            publish_time=_dt(days_ago).strftime("%Y-%m-%d"), views=views, publisher_id=pub,
        )
        db.add(d)
        demands[did] = d
    db.flush()

    # ── 洽谈意向 ──────────────────────────────────────────
    # incoming（发给张明的）
    intents_data = [
        (1001, 201, wang_prof, "pending", "王教授对贵司发布的「AI视觉算法能力对外输出」供给非常感兴趣，希望深入了解技术细节和合作模式。", 0, True),
        (1002, 202, wang_prof, "pending", "赵教授希望采购GPU算力用于深度学习实验，对贵司的算力共享方案感兴趣。", 1, True),
        (1003, 302, None, "pending", "刘总看到贵司的「物联网平台开发」需求，希望提交外包方案。", 2, False),
        # outgoing（张明发起的）
        (2001, 1, zhangming, "pending", "我方对贵实验室的计算机视觉算法研发合作项目非常感兴趣，希望能安排技术对接。", 3, False),
        (2002, 3, zhangming, "accepted", "我方愿意提供实训基地，定向培养金融科技复合型人才。", 4, False),
        (2003, 103, zhangming, "rejected", "我方具备边缘计算平台开发经验，希望承接该项目。", 8, False),
        # 洽谈中
        (3001, 2, zhangming, "chatting", "双方已确认合作意向，正在讨论技术方案和知识产权分配。最新回复：方案A可行，建议下周会面。", 0, True),
        (3002, 3, zhangming, "chatting", "已确认培养方案，正在讨论实训周期和考核标准。最新回复：同意贵司提出的3个月实训计划。", 1, False),
    ]
    intents = {}
    for iid, demand_id, sender, status, message, days_ago, unread in intents_data:
        demand = demands[demand_id]
        if sender is zhangming:
            receiver_id = demand.publisher_id or wang_prof.id
            target_org, target_contact, target_role = "智云科技有限公司", "张明", zhangming.info
        elif sender is wang_prof:
            receiver_id = zhangming.id
            target_org, target_contact, target_role = "计算机学院AI实验室", "王教授", "实验室负责人"
        else:  # 刘总 → 张明的物联网需求
            receiver_id = zhangming.id
            target_org, target_contact, target_role = "智联物联科技有限公司", "刘总", "技术VP"
        it = Intent(
            id=iid, demand_id=demand_id, sender_id=(sender.id if sender else None) or wang_prof.id,
            receiver_id=receiver_id, target_org=target_org, target_contact=target_contact,
            target_role=target_role, message=message, status=status, unread=unread,
        )
        it.created_at = _dt(days_ago, 9, 30)
        db.add(it)
        intents[iid] = it
    db.flush()

    # ── 会话（chatting 意向对应）─────────────────────────
    s7 = TalkSession(id=7, intent_id=3001, demand_id=2, title="AI工业质检联合实验室",
                     party_a="智云科技有限公司", party_b="材料科学与工程学院", status="chatting")
    s8 = TalkSession(id=8, intent_id=3002, demand_id=3, title="金融科技人才培养",
                     party_a="智云科技有限公司", party_b="经济管理学院", status="chatting")
    db.add_all([s7, s8])
    db.flush()
    msgs = [
        (7, None, "系统", "双方已同意洽谈，会话已建立。", "system", 3),
        (7, zhangming.id, "张明", "王教授您好，我们对方案A的技术路线很感兴趣，想约个时间详细讨论。", "text", 2),
        (7, wang_prof.id, "王教授", "方案A可行，建议下周会面，带上实验室的技术白皮书。", "text", 1),
        (8, None, "系统", "双方已同意洽谈，会话已建立。", "system", 4),
        (8, wang_prof.id, "张主任", "同意贵司提出的3个月实训计划，请提供课程大纲初稿。", "text", 2),
        (8, zhangming.id, "张明", "收到，本周五前发您课程大纲与考核标准草案。", "text", 1),
    ]
    for sid, sender_id, sname, content, mtype, days_ago in msgs:
        m = Message(session_id=sid, sender_id=sender_id, sender_name=sname, content=content, msg_type=mtype)
        m.created_at = _dt(days_ago, 15, 20)
        db.add(m)

    # ── 合作项目 ─────────────────────────────────────────
    projects = [
        Project(id=1, session_id=7, title="AI工业质检联合实验室", partner="材料科学与工程学院",
                type="联合研发", status="in_progress", start_date="2025-07-10", progress=30, owner_id=zhangming.id),
        Project(id=2, session_id=8, title="金融科技人才培养", partner="经济管理学院",
                type="人才招聘", status="signing", start_date="2025-07-08", progress=60, owner_id=zhangming.id),
        Project(id=3, title="边缘计算平台开发", partner="智联物联科技",
                type="项目外包", status="completed", start_date="2025-06-20", progress=100, owner_id=zhangming.id),
    ]
    db.add_all(projects)

    # ── 人才 / 教授 / 专利 / 科研课题 ─────────────────────
    db.add_all([
        Talent(name="陈思远", title="算法工程师", org="智云科技有限公司", field="计算机视觉",
               tags=["AI", "视觉识别"], intro="5年工业视觉检测算法经验，主导过3个落地项目。"),
        Talent(name="林晓彤", title="数据分析师", org="校友金融科技公司", field="金融科技",
               tags=["FinTech", "大数据"], intro="擅长风控建模与数据挖掘。"),
        Talent(name="赵启铭", title="嵌入式工程师", org="智联物联科技有限公司", field="物联网",
               tags=["IoT", "边缘计算"], intro="边缘计算设备研发方向。"),
    ])
    db.add_all([
        Professor(name="王教授", title="教授 / 实验室负责人", org="计算机学院AI实验室",
                  research_area="计算机视觉、深度学习", achievements="主持国家自然科学基金2项，发表CCF-A论文15篇。"),
        Professor(name="李教授", title="副院长 / 教授", org="材料科学与工程学院",
                  research_area="纳米材料、涂层技术", achievements="授权发明专利20余项，获省科技进步一等奖。"),
        Professor(name="刘教授", title="实验室主任", org="化工学院新能源实验室",
                  research_area="固态电池、电解质材料", achievements="授权发明专利12项，与多家头部车企合作。"),
    ])
    db.add_all([
        Patent(title="基于深度学习的目标检测方法", patent_no="ZL202410123456.7", org="计算机学院",
               inventor="陈教授", category="发明专利", price="20-50万",
               intro="适用于工业质检、安防监控等场景的目标检测专利。"),
        Patent(title="固态电解质材料及其制备方法", patent_no="ZL202310654321.2", org="化工学院新能源实验室",
               inventor="刘教授", category="发明专利", price="100-300万",
               intro="固态电池核心材料专利池，可独家或非独家授权。"),
        Patent(title="5G通信信道估计优化方法", patent_no="ZL202220987654.3", org="华讯通信技术有限公司",
               inventor="黄总", category="发明专利", price="面议", intro="5G核心专利池之一。"),
    ])
    db.add_all([
        ResearchProject(title="工业视觉缺陷检测算法研究", org="计算机学院AI实验室", leader="王教授",
                        field="人工智能", budget="50-80万", intro="面向工业质检场景的高精度缺陷检测算法。"),
        ResearchProject(title="纳米涂层材料航空应用研究", org="材料科学与工程学院", leader="李教授",
                        field="新材料", budget="100-200万", intro="纳米涂层在航空航天领域的应用验证。"),
        ResearchProject(title="图神经网络风控建模", org="经济管理学院", leader="张主任",
                        field="金融科技", budget="面议", intro="基于图神经网络的金融风控联合研究。"),
    ])

    # ── 数据资产 ─────────────────────────────────────────
    db.add_all([
        DataAsset(name="校友企业工商信息库", category="企业信息", level="internal", owner="平台运营中心",
                  format="MySQL", record_count=1286, masking_rule="统一社会信用代码部分遮蔽",
                  description="已认证校友企业的基础工商信息。"),
        DataAsset(name="校企合作项目库", category="合作项目", level="public", owner="平台运营中心",
                  format="PostgreSQL", record_count=356, masking_rule="无",
                  description="历史撮合成功的合作项目公开信息。"),
        DataAsset(name="科研成果数据集", category="科研成果", level="internal", owner="计算机学院",
                  format="CSV", record_count=5200, masking_rule="作者联系方式脱敏",
                  description="院系科研成果结构化数据。"),
        DataAsset(name="在校生就业意向抽样", category="个人数据", level="secret", owner="就业指导中心",
                  format="MySQL", record_count=8600, masking_rule="姓名/学号/手机号全字段脱敏",
                  description="涉个人敏感信息，仅限管理员授权访问。"),
    ])

    db.add(AuditLog(actor="系统", action="初始化", target="平台", detail="演示种子数据初始化完成"))
    db.commit()
