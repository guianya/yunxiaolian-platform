# 云校联 · 校企双向数字服务与数据共享平台

面向校友企业与高校院系的双向服务平台：企业发布技术需求、共享数据资产；高校发布科研课题、开放技术供给。供需撮合、在线洽谈、数据资产分级管控、合规审计一体化。

本仓库是**可落地部署的全栈版本**：React 前端 + FastAPI 后端 + PostgreSQL，Docker 一键部署。

## 技术栈

| 层 | 技术 |
| --- | --- |
| 前端 `apps/web` | React 19 · TypeScript · Vite · Tailwind CSS · shadcn/ui · React Router 7 |
| 后端 `apps/api` | Python 3.12 · FastAPI · SQLAlchemy 2.0 · JWT（PBKDF2 口令散列） |
| 数据库 | PostgreSQL 16（生产）/ SQLite（本地零配置开发） |
| 部署 | Docker · docker-compose · Nginx 反代 |

## 快速开始（Docker，推荐）

```bash
cp .env.example .env     # 按需修改 JWT_SECRET 等
docker compose up -d --build
```

访问 `http://localhost`（端口由 `.env` 的 `WEB_PORT` 控制）。

首次启动时后端自动建表；数据库为空时写入一套演示数据（设 `SEED_DEMO_DATA=false` 可关闭）。

### 演示账号

| 入口 | 账号 | 密码 | 状态 |
| --- | --- | --- | --- |
| 用户端（校友/企业） | `zhangming` | `123456` | 企业已入驻（智云科技） |
| 用户端 | `review` | `123456` | 入驻审核中 |
| 用户端 | `new` | `123456` | 未入驻 |
| 高校端 | `school_wang` | `123456` | 院系已入驻 |
| 高校端 | `school_new` | `123456` | 入驻审核中 |
| 管理端 | `admin` | `admin123` | 平台管理员 |

> 后端未启动时，前端登录页自动降级为「演示模式」（本地模拟登录，数据为内置演示数据），便于纯前端预览。

## 本地开发

```bash
# 后端（默认 SQLite，无需任何外部服务）
cd apps/api
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# 前端（另开终端，/api 已由 Vite proxy 转发到 :8000）
cd apps/web
npm ci
npm run dev        # http://localhost:3000
```

API 文档（Swagger UI）：`http://localhost:8000/api/docs`

## 目录结构

```
├── apps/
│   ├── web/            # React 前端
│   │   ├── src/lib/api.ts        # API 客户端（JWT、错误封装）
│   │   ├── src/lib/auth.ts       # 登录/注册（含离线演示降级）
│   │   ├── src/lib/match.ts      # 供需撮合服务层
│   │   └── nginx.conf            # 生产反代配置
│   └── api/            # FastAPI 后端
│       └── app/
│           ├── models.py         # 14 张业务表
│           ├── routers/          # auth/demands/match/entry/resources/assets/admin/matching
│           └── seed.py           # 演示种子数据
├── docker-compose.yml
└── .env.example
```

## 核心业务闭环（已接通真实后端）

```
发布供需 → 平台审核（校方需求）→ 大厅浏览 → AI 匹配（规则引擎）
        → 发起洽谈意向 → 对方同意/拒绝 → 在线会话 → 达成合作（生成项目）/ 终止
```

- 需求状态机：`draft → reviewing → recruiting ⇄ negotiating → completed / closed / rejected`
- 意向状态机：`pending → accepted/rejected → chatting → cooperated / terminated`
- 规则详见 `design-doc` 系列文档（供需撮合业务架构设计）

## API 概览

| 分组 | 端点 |
| --- | --- |
| 认证 | `POST /api/auth/register` `POST /api/auth/login` `GET /api/auth/me` |
| 供需 | `GET/POST /api/demands` `GET/PATCH /api/demands/{id}` `POST /api/demands/{id}/submit` `POST /api/demands/{id}/review` `POST /api/demands/{id}/close` |
| 洽谈 | `POST /api/demands/{id}/intents` `GET /api/intents` `POST /api/intents/{id}/respond` |
| 会话/项目 | `GET /api/sessions` `GET/POST /api/sessions/{id}/messages` `POST /api/sessions/{id}/status` `GET /api/projects` |
| AI 匹配 | `GET /api/match/recommend/{demand_id}`（规则引擎 v1：标签重合 + 类型契合 + 供需互补） |
| 入驻 | `GET /api/enterprises` `POST /api/enterprises/apply` `POST /api/enterprises/{id}/review` `GET /api/institutions` |
| 资源库 | `GET/POST /api/resources/{talents\|professors\|professor-needs\|courses\|patents\|research\|jobs\|equipment\|training-programs}` `POST /api/resources/{kind}/{id}/review` |
| 通知/统计 | `GET /api/notifications` `POST /api/notifications/{id}/read` `POST /api/notifications/read-all` `GET /api/stats/me` |
| 数据资产 | `GET/POST /api/assets` `POST /api/assets/{id}/authorize` `GET /api/authorizations` |
| 管理端 | `GET /api/admin/stats` `GET /api/admin/review-queue` `GET /api/admin/audit-logs` |

## 前后端集成现状

已接通真实 API 的页面：

- **认证**：用户端 / 高校端登录注册（含离线演示降级）
- **用户端**：工作台（个人统计、热门供给）、供需撮合（四象限列表、我的发布、洽谈管理、AI 匹配、合作项目）、撮合大厅、人才招聘、产业教授、专利成果、科研合作、企业入驻（我的申请）
- **高校端**：工作台（个人统计、热门供给）、消息中心（真实站内通知 + 已读同步）、人才招聘、产业教授、专利成果、科研合作（含企业需求）
- **管理端**：管理首页（平台统计、审核队列）、入驻审核（真实审核通过/驳回）、撮合管理（需求审核、洽谈意向、合作会话、项目追踪）、数据资产、授权审批（共享记录）、运营监管

以上页面均遵循「API 优先、失败降级到内置演示数据」的模式，后端不可达时页面仍可浏览。

仍为静态展示的页面：管理端人才/科研/教授/专利四个说明性模块、高校端机构/内容/就业管理页、落地页——以介绍性内容为主，无对应业务数据流。

## 环境变量

见 [.env.example](.env.example)。后端配置前缀为 `YXL_`：`YXL_DATABASE_URL` / `YXL_JWT_SECRET` / `YXL_SEED_DEMO_DATA` / `YXL_CORS_ORIGINS`。

## 安全说明

- 口令使用 PBKDF2-HMAC-SHA256（12 万次迭代）加盐散列
- 全部业务接口 JWT 鉴权，管理端接口有角色校验
- 生产部署前请修改 `JWT_SECRET` 与数据库密码，并将 `CORS_ORIGINS` 收敛到实际域名

## License

MIT
