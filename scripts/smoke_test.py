"""后端核心闭环冒烟测试：登录 → 供需 → 洽谈 → 会话 → 项目 → 管理端。"""
import json
import urllib.request

import os
BASE = os.environ.get("YXL_API_BASE", "http://localhost:8000/api")


def req(method, path, body=None, token=None):
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.Request(BASE + path, data=data, method=method)
    r.add_header("Content-Type", "application/json")
    if token:
        r.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(r) as resp:
            return resp.status, json.loads(resp.read() or b"null")
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"null")


fails = []

def check(name, cond, extra=""):
    print(("PASS " if cond else "FAIL ") + name, extra)
    if not cond:
        fails.append(name)


# 1. 登录三端
s, r = req("POST", "/auth/login", {"account": "zhangming", "password": "123456", "role": "user"})
check("用户端登录", s == 200 and r["user"]["enterprise_status"] == "approved", f"status={s}")
zm = r["token"]

s, r = req("POST", "/auth/login", {"account": "school_wang", "password": "123456", "role": "school"})
check("高校端登录", s == 200, f"status={s}")
wp = r["token"]

s, r = req("POST", "/auth/login", {"account": "admin", "password": "admin123", "role": "admin"})
check("管理端登录", s == 200, f"status={s}")
ad = r["token"]

s, r = req("POST", "/auth/login", {"account": "zhangming", "password": "wrong", "role": "user"})
check("错误密码被拒绝", s == 401, f"status={s}")

s, r = req("POST", "/auth/login", {"account": "zhangming", "password": "123456", "role": "admin"})
check("角色入口隔离", s == 403, f"status={s}")

# 2. 供需列表
s, r = req("GET", "/demands?source=school&is_supply=0")
check("校方需求列表", s == 200 and len(r) == 4, f"n={len(r) if isinstance(r, list) else '?'}")
s, r = req("GET", "/demands?source=enterprise&is_supply=1")
check("企业供给列表", s == 200 and len(r) == 4, f"n={len(r) if isinstance(r, list) else '?'}")
s, r = req("GET", "/demands?mine=true", token=zm)
check("我的发布", s == 200 and len(r) >= 5, f"n={len(r) if isinstance(r, list) else '?'}")

# 3. 发布需求（企业发布即生效）
s, r = req("POST", "/demands", {
    "title": "冒烟测试-数据中台共建", "source": "enterprise", "is_supply": False,
    "type": "联合研发", "tags": ["大数据"], "budget": "50-100万", "deadline": "2026-12-31",
    "intro": "冒烟测试发布"}, token=zm)
check("发布需求", s == 201 and r["status"] == "recruiting", f"status={s}")
new_demand_id = r["id"]

# 4. 校方对新需求发起洽谈
s, r = req("POST", f"/demands/{new_demand_id}/intents", {"demand_id": new_demand_id, "message": "我院希望承接该数据中台项目"}, token=wp)
check("发起洽谈意向", s == 201 and r["intentStatus"] == "pending", f"status={s}")
intent_id = r["id"]

s, r = req("POST", f"/demands/{new_demand_id}/intents", {"demand_id": new_demand_id, "message": "重复"}, token=wp)
check("重复洽谈被拒绝", s == 409, f"status={s}")

# 5. 企业收到意向并同意 → 生成会话
s, r = req("GET", "/intents?box=incoming", token=zm)
check("待我处理意向", s == 200 and any(i["id"] == intent_id for i in r), f"status={s}")

s, r = req("POST", f"/intents/{intent_id}/respond", {"accept": True}, token=zm)
check("同意洽谈生成会话", s == 200 and r["intentStatus"] == "chatting" and r["sessionId"] > 0, f"status={s}")
session_id = r["sessionId"]

# 6. 会话消息
s, r = req("POST", f"/sessions/{session_id}/messages", {"content": "你好，我们期待与贵院合作"}, token=zm)
check("发送消息", s == 201, f"status={s}")
s, r = req("GET", f"/sessions/{session_id}/messages", token=wp)
check("读取消息", s == 200 and len(r) >= 2, f"n={len(r) if isinstance(r, list) else '?'}")

# 7. 达成合作 → 生成项目，需求 completed
s, r = req("POST", f"/sessions/{session_id}/status", {"status": "cooperated"}, token=zm)
check("达成合作生成项目", s == 200 and r.get("projectId"), f"status={s}")
s, r = req("GET", f"/demands/{new_demand_id}", token=zm)
check("需求状态流转为已完成", s == 200 and r["status"] == "completed", f"status={r.get('status')}")

s, r = req("GET", "/projects", token=zm)
check("合作项目列表", s == 200 and len(r) >= 4, f"n={len(r) if isinstance(r, list) else '?'}")

# 8. AI 匹配
s, r = req("GET", "/match/recommend/102", token=zm)
check("AI匹配推荐", s == 200 and len(r["results"]) > 0, f"n={len(r.get('results', []))}")

# 9. 企业入驻申请 + 管理员审核
s, r = req("POST", "/auth/login", {"account": "new", "password": "123456", "role": "user"})
lihua = r["token"]
s, r = req("POST", "/enterprises/apply", {"name": "冒烟测试科技有限公司", "industry": "软件", "scale": "初创"}, token=lihua)
check("企业入驻申请", s == 201 and r["status"] == "reviewing", f"status={s}")
ent_id = r["id"]
s, r = req("POST", f"/enterprises/{ent_id}/review", {"approve": True}, token=ad)
check("管理员审核企业", s == 200 and r["status"] == "approved", f"status={s}")
s, r = req("GET", "/auth/me", token=lihua)
check("入驻状态同步", r["enterprise_status"] == "approved", f"got={r.get('enterprise_status')}")

# 10. 管理端统计与权限
s, r = req("GET", "/admin/stats", token=ad)
check("管理端统计", s == 200 and r["enterprises"]["total"] >= 10, f"status={s}")
s, r = req("GET", "/admin/stats", token=zm)
check("非管理员被拒", s == 403, f"status={s}")

# 11. 数据资产：涉密不可见、授权
s, r = req("GET", "/assets", token=zm)
check("普通用户不见涉密资产", s == 200 and all(a["level"] != "secret" for a in r), f"n={len(r)}")
s, r = req("GET", "/assets", token=ad)
secret_id = next((a["id"] for a in r if a["level"] == "secret"), None)
check("管理员可见涉密资产", secret_id is not None)
s, r = req("POST", f"/assets/{secret_id}/authorize", {"grantee": "智云科技有限公司"}, token=zm)
check("涉密资产普通用户不可授权", s == 403, f"status={s}")
s, r = req("POST", f"/assets/{secret_id}/authorize", {"grantee": "智云科技有限公司"}, token=ad)
check("管理员授权涉密资产", s == 201, f"status={s}")

print()
print("FAILED:", fails if fails else "none — all passed")
