"""演示种子数据 —— 与前端演示版本的 mock 数据一致，数据库为空时自动写入。"""
from datetime import datetime, timedelta

from sqlalchemy import select, func, text
from sqlalchemy.orm import Session

from .models import (
    AuditLog, Course, DataAsset, Demand, Enterprise, Equipment, Institution, Intent,
    Job, Message, Notification, Patent, Professor, ProfessorNeed, Project,
    ResearchProject, Talent, TalkSession, TrainingProgram, User,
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

    # ── 人才库 / 简历 ─────────────────────────────────────
    db.add_all([
        Talent(name="李明", major="计算机科学与技术", grade="2026届硕士", gpa="3.8/4.0",
               skills=["React", "TypeScript", "Node.js"], expect_position="前端开发", expect_city="杭州",
               status="interview", match_score=92, source="校企联合培养", projects=3, awards="ACM银牌"),
        Talent(name="王芳", major="人工智能", grade="2026届博士", gpa="3.9/4.0",
               skills=["PyTorch", "NLP", "计算机视觉"], expect_position="AI算法工程师", expect_city="北京",
               status="reviewed", match_score=88, source="平台投递", projects=5, awards="CCF-A 3篇"),
        Talent(name="张伟", major="机械工程", grade="2025届本科", gpa="3.6/4.0",
               skills=["SolidWorks", "AutoCAD", "ANSYS"], expect_position="机械设计", expect_city="深圳",
               status="pending", match_score=85, source="实习转正", projects=2, awards="机械创新大赛一等奖"),
        Talent(name="陈静", major="软件工程", grade="2026届硕士", gpa="3.7/4.0",
               skills=["Java", "Spring Boot", "MySQL"], expect_position="后端开发", expect_city="上海",
               status="hired", match_score=90, source="校友推荐", projects=4, awards="挑战杯省金"),
    ])

    # ── 产业教授 / 聘任需求 / 课程 ─────────────────────────
    db.add_all([
        Professor(name="张建国", title="高级工程师", company="华为技术有限公司", industry="通信技术",
                  field="5G/6G通信", experience="15年", education="博士", status="active",
                  courses=["移动通信原理", "5G网络架构"], students=156,
                  achievements=["主导3项国际标准制定", "发明专利20项"], school="浙江大学", hire_date="2023-09"),
        Professor(name="李慧敏", title="技术总监", company="阿里巴巴达摩院", industry="人工智能",
                  field="大模型/NLP", experience="12年", education="博士", status="active",
                  courses=["自然语言处理", "大模型技术导论"], students=128,
                  achievements=["ACL论文10篇", "开源项目Star 5k+"], school="清华大学", hire_date="2024-03"),
        Professor(name="王志强", title="首席科学家", company="宁德时代", industry="新能源",
                  field="固态电池", experience="18年", education="博士", status="active",
                  courses=["电化学储能", "新能源材料"], students=95,
                  achievements=["发明专利50+项", "国家科技进步二等奖"], school="华中科技大学", hire_date="2023-06"),
    ])
    db.add_all([
        ProfessorNeed(school="浙江大学", department="计算机学院", course="大模型技术与应用", type="part_time",
                      requirements="具有大模型研发经验，发表过顶会论文", deadline="2025-08-30", status="recruiting", applicants=5),
        ProfessorNeed(school="清华大学", department="材料学院", course="新能源材料前沿", type="visiting",
                      requirements="固态电池领域5年以上研发经验", deadline="2025-09-15", status="recruiting", applicants=3),
        ProfessorNeed(school="华中科技大学", department="电子信息学院", course="5G通信系统设计", type="part_time",
                      requirements="通信行业10年以上工程经验", deadline="2025-08-10", status="pending", applicants=0),
    ])
    db.add_all([
        Course(name="移动通信原理", professor="张建国", company="华为", students=86, hours=48, semester="2025春", mode="线上线下混合", evaluation="4.8"),
        Course(name="自然语言处理", professor="李慧敏", company="阿里", students=72, hours=48, semester="2025春", mode="线上直播", evaluation="4.9"),
        Course(name="电化学储能", professor="王志强", company="宁德时代", students=58, hours=32, semester="2025春", mode="线下授课", evaluation="4.7"),
    ])

    # ── 专利 ─────────────────────────────────────────────
    db.add_all([
        Patent(name="一种基于Transformer的图像分割方法及系统", type="invention", category="人工智能",
               school="浙江大学", department="计算机学院", inventor="陈明, 李华", status="authorized",
               apply_date="2023-05-12", patent_no="ZL202310123456.7",
               abstract="本发明提出了一种基于改进Transformer架构的图像分割方法，通过引入多尺度注意力机制，显著提升了分割精度。",
               value="高", tags=["计算机视觉", "深度学习"], views=1256, intents=8, is_cooperation=True),
        Patent(name="固态电解质薄膜制备装置及方法", type="invention", category="新能源",
               school="清华大学", department="材料学院", inventor="李华, 王强", status="pending",
               apply_date="2024-08-15", patent_no="ZL202420987654.3",
               abstract="本发明涉及一种固态电解质薄膜的制备装置，采用磁控溅射与化学气相沉积联用技术。",
               value="极高", tags=["固态电池", "纳米材料"], views=2341, intents=15, is_cooperation=True),
        Patent(name="农业大棚智能温控系统", type="utility", category="物联网",
               school="华中科技大学", department="电子信息学院", inventor="王刚", status="authorized",
               apply_date="2022-11-03", patent_no="ZL202211567890.1",
               abstract="本实用新型提供了一种基于物联网技术的农业大棚智能温控系统。",
               value="中", tags=["物联网", "智慧农业"], views=892, intents=4, is_cooperation=False),
        Patent(name="一种量子密钥分发系统", type="invention", category="量子通信",
               school="中国科学技术大学", department="物理学院", inventor="张量子, 李光子", status="public",
               apply_date="2025-01-20", patent_no="CN202510012345.6",
               abstract="本发明提出了一种基于纠缠光子对的量子密钥分发系统。",
               value="极高", tags=["量子通信", "加密技术"], views=1876, intents=12, is_cooperation=True),
        Patent(name="基于联邦学习的隐私计算平台", type="invention", category="人工智能",
               school="上海交通大学", department="人工智能学院", inventor="赵联邦, 钱安全", status="public",
               apply_date="2024-06-01", patent_no="CN202410567890.2",
               abstract="本平台采用联邦学习框架，实现数据不出域的联合建模。",
               value="高", tags=["联邦学习", "隐私计算"], views=1567, intents=9, is_cooperation=True),
    ])

    # ── 科研项目 ──────────────────────────────────────────
    db.add_all([
        ResearchProject(title="基于深度学习的工业缺陷检测系统", category="人工智能", school="浙江大学",
                        team="智能视觉实验室", leader="陈教授", budget="80万", progress=65, status="recruiting",
                        start_date="2025-03", end_date="2026-03", partners=3, outputs="论文2篇 / 专利1项",
                        tags=["计算机视觉", "深度学习"]),
        ResearchProject(title="新型固态电池材料研发", category="新能源", school="清华大学",
                        team="能源材料实验室", leader="李教授", budget="200万", progress=30, status="recruiting",
                        start_date="2025-01", end_date="2027-12", partners=2, outputs="专利2项",
                        tags=["固态电池", "纳米材料"]),
        ResearchProject(title="5G+AIoT智慧农业平台", category="物联网", school="华中科技大学",
                        team="物联网实验室", leader="王教授", budget="120万", progress=85, status="in_progress",
                        start_date="2024-09", end_date="2025-09", partners=5, outputs="软著3项 / 专利1项",
                        tags=["5G", "物联网"]),
    ])

    # ── 招聘岗位 ──────────────────────────────────────────
    db.add_all([
        Job(title="前端开发工程师（实习生）", type="internship", department="计算机学院", company="智云科技有限公司",
            location="杭州", salary="200-250/天", applicants=45, status="active", publish_date="2025-07-01",
            deadline="2025-08-15", views=1280, source="校友企业", review_status="approved"),
        Job(title="AI算法研究员", type="fulltime", department="人工智能学院", company="达摩院",
            location="北京", salary="25-40K", applicants=32, status="active", publish_date="2025-06-28",
            deadline="2025-08-30", views=956, source="平台推荐", review_status="approved"),
        Job(title="新媒体运营实习生", type="internship", department="传媒学院", company="蓝海传媒集团",
            location="上海", salary="150-200/天", applicants=28, status="active", publish_date="2025-07-05",
            deadline="2025-07-31", views=742, source="校友企业", review_status="approved"),
        Job(title="机械设计工程师", type="fulltime", department="机械工程学院", company="精密制造集团",
            location="深圳", salary="18-28K", applicants=19, status="paused", publish_date="2025-06-15",
            deadline="2025-08-20", views=534, source="企业入驻", review_status="approved"),
        Job(title="嵌入式软件开发", type="fulltime", department="电子信息学院", company="智联物联科技",
            location="成都", salary="20-35K", applicants=24, status="active", publish_date="2025-07-02",
            deadline="2025-09-01", views=689, source="校友企业", review_status="approved"),
        Job(title="大模型算法工程师", type="fulltime", department="计算机学院", company="智云科技有限公司",
            location="杭州", salary="30-50K", applicants=0, status="active", publish_date="2025-07-18",
            deadline="2025-09-30", views=12, source="校友企业", review_status="reviewing"),
    ])

    # ── 科研设备 ──────────────────────────────────────────
    db.add_all([
        Equipment(name="高分辨透射电子显微镜", model="TEM-F30", lab="材料分析中心", status="available",
                  price="2000元/小时", specs=["分辨率0.1nm", "加速电压300kV"], bookings=156),
        Equipment(name="深度学习计算集群", model="NVIDIA DGX-A100", lab="AI计算中心", status="available",
                  price="500元/小时", specs=["8x A100 GPU", "1TB内存"], bookings=342),
        Equipment(name="质谱联用仪", model="LC-MS/MS", lab="化学分析中心", status="busy",
                  price="800元/小时", specs=["分辨率>100k", "质量精度<1ppm"], bookings=89),
    ])

    # ── 定向培养项目 ──────────────────────────────────────
    db.add_all([
        TrainingProgram(name="阿里云前端工程师定向培养", company="阿里云", department="计算机学院", students=24,
                        status="进行中", start_date="2025-03-01", end_date="2025-08-31",
                        completion_rate=78, placement_rate=65, tags=["React", "云原生"]),
        TrainingProgram(name="华为ICT精英实训营", company="华为技术", department="电子信息学院", students=18,
                        status="进行中", start_date="2025-04-01", end_date="2025-09-30",
                        completion_rate=85, placement_rate=72, tags=["5G", "网络工程"]),
        TrainingProgram(name="宁德时代新能源工程师计划", company="宁德时代", department="材料学院", students=12,
                        status="已结营", start_date="2024-09-01", end_date="2025-03-01",
                        completion_rate=92, placement_rate=83, tags=["固态电池", "材料科学"]),
    ])

    # ── 站内通知（王教授视角，供校方消息中心演示）────────────
    notices = [
        ("洽谈申请", "【计算机视觉算法研发】收到新的洽谈意向", "智云科技有限公司发起合作洽谈，寻求联合开发工业质检算法。", "unread", "智云科技有限公司", "查看意向", "/school/match", 0),
        ("洽谈回复", "【云计算资源合作】洽谈意向已被同意", "蓝海数据服务有限公司已同意您的洽谈意向，可以进入合作会话。", "unread", "蓝海数据服务有限公司", "进入会话", "/school/match", 1),
        ("需求审核", "【人才招聘需求】已通过平台审核", "您的「金融科技人才培养计划」需求已通过审核，现已上线招募。", "unread", "云校联平台", "查看需求", "/school/match", 2),
        ("洽谈申请", "【物联网传感器采购】收到新的洽谈意向", "智联物联科技有限公司发起合作洽谈，可提供高精度工业级传感器。", "unread", "智联物联科技有限公司", "查看意向", "", 3),
        ("合作达成", "【云计算资源合作】已成功签约", "您与蓝海数据服务有限公司的云计算资源合作已正式签约。", "read", "蓝海数据服务有限公司", "", "", 26),
        ("系统通知", "平台发布《数据共享规范 V2.0》", "新版规范已生效，请及时了解更新内容。", "read", "云校联平台", "", "", 30),
    ]
    for ntype, title, desc, status, sender, action, link, hours_ago in notices:
        n = Notification(user_id=wang_prof.id, type=ntype, title=title, desc=desc,
                         status=status, sender=sender, action=action, action_link=link)
        n.created_at = _dt(0, 9, 0) - timedelta(hours=hours_ago)
        db.add(n)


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
    _reset_sequences(db)


def _reset_sequences(db: Session) -> None:
    """种子数据使用了显式 ID，PostgreSQL 自增序列不会自动跟进，需要重置，否则后续 INSERT 主键冲突。"""
    if db.bind is None or db.bind.dialect.name != "postgresql":
        return
    tables = [
        "users", "enterprises", "institutions", "demands", "intents", "sessions", "messages",
        "projects", "talents", "professors", "professor_needs", "courses", "patents",
        "research_projects", "jobs", "equipment", "training_programs", "notifications",
        "data_assets", "asset_authorizations", "audit_logs",
    ]
    for table in tables:
        db.execute(text(
            f"SELECT setval(pg_get_serial_sequence('{table}', 'id'), "
            f"COALESCE((SELECT MAX(id) FROM {table}), 1))"
        ))
    db.commit()
