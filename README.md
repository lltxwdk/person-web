# GEO 前端（AI-GEO Web）

GEO 产品的前端 UI 层，基于 Next.js + Tailwind CSS + shadcn/ui 构建。

新增 AI 原生内容工坊：支持文本脱水与结构转化、语义距离计算、权威佐证注入。

## 页面

- `/login` — 基础登录
- `/dashboard` — GEO 数据看板（多模型诊断结果汇总）
- `/diagnosis` — 诊断输入 / 任务管理
- `/agents` — 智能体优化工坊
- `/diagnosis/reports` — 诊断报告（语义差距逆向工程）
- `/content-lab` — AI 原生内容工坊

## 技术栈

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- shadcn/ui (radix-nova)
- React Query
- Zustand
- Axios
- Socket.io-client
- Recharts

## 快速开始

### 1. 启动后端

```bash
cd AI-GEO/backend
source .venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8000 --loop asyncio
```

### 2. 启动前端

```bash
cd AI-GEO/web
pnpm install
pnpm dev
```

访问 http://localhost:3000

默认登录账号：

- 邮箱：`admin@geo.ai`
- 密码：`geo123456`

## 后端对接

`.env.local` 已默认关闭 Mock，直接对接本地后端。若要在无后端环境下运行前端，可改为：

```env
NEXT_PUBLIC_MOCK_API=true
```

完整配置示例：

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_WS_URL=ws://localhost:8000/ws/tasks
NEXT_PUBLIC_MOCK_API=false
```

## 脚本

- `pnpm dev` — 开发服务器
- `pnpm build` — 生产构建
- `pnpm typecheck` — TypeScript 类型检查
- `pnpm lint` — ESLint
