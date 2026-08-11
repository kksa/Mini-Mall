# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 技术栈

- **Next.js 16.3** (App Router) — 此版本有 breaking changes，API 和约定可能与训练数据不同
- **Prisma 6** with SQLite（客户端生成到 `src/generated/prisma/`）
- **Tailwind CSS 4** — 使用 `@import "tailwindcss"` 和 `@theme inline` 语法
- **jose** 处理 JWT 认证，**bcryptjs** 密码哈希，**zod** 请求校验

## 常用命令

```bash
npm run dev          # 开发服务器 localhost:3000
npm run build        # 生产构建
npm run lint         # ESLint
npm run db:migrate   # prisma migrate dev
npm run db:seed      # 用 tsx 执行 prisma/seed.ts 填充测试数据
npm run db:reset     # prisma migrate reset --force（重置并重新跑所有迁移）
```

## 项目架构

```
src/
├── app/                    # Next.js App Router（页面和 API 路由）
│   ├── api/auth/           # 登录/注册/登出/me API（POST 路由返回 JSON）
│   ├── login/              # 登录页面（Client Component + 表单组件）
│   ├── register/           # 注册页面
│   └── layout.tsx          # 根布局：Header + main + Footer
├── components/
│   ├── layout/             # Header, Footer, SearchBar, UserMenu, CartLink
│   ├── products/           # ProductCard
│   └── ui/                 # Button, Card, Input, Select, Textarea, Badge
├── lib/                    # 共享工具库，不包含 React 组件
│   ├── prisma.ts           # Prisma 单例（development 下复用 globalThis）
│   ├── auth.ts             # JWT session 创建/校验/获取用户/requireUser/requireAdmin
│   ├── cart.ts             # 匿名购物车（session cookie）+ 登录后合并
│   ├── orders.ts           # 订单状态机：合法的状态转换规则
│   ├── password.ts         # bcrypt hash/compare
│   ├── validators.ts       # Zod schema：登录/注册/商品/分类/结算
│   ├── api.ts              # ok()/fail() 统一 JSON 响应
│   └── format.ts           # formatPrice / formatDate
├── types/
│   └── index.ts            # SafeUser, CartWithItems, OrderWithItems, PaginatedResponse 等类型
├── generated/prisma/       # Prisma Client 生成文件（不要手动编辑）
└── proxy.ts                # Next.js middleware：保护 /admin 路由，校验 JWT role=ADMIN
```

## 关键设计模式

### 认证体系
- JWT 通过 `jose` 签发，以 httpOnly cookie（名称为 `session`）存储，7天过期
- `requireUser()` 和 `requireAdmin()` 是路由 handler 的防护函数
- proxy.ts middleware 对 `/admin/*` 做前置拦截

### 购物车
- 匿名用户通过 cookie `cartSessionId` 标识，30天有效期
- 登录时自动合并匿名购物车到用户购物车（`mergeAnonymousCartIntoUser`）
- 购物车行有 `@@unique([cartId, productId])` 约束，重复商品增加数量而非新增行

### 订单状态机
- 状态：`PENDING → PAID → SHIPPED → DELIVERED`，任意状态可 CANCEL
- `canTransition()` 校验每次状态变更的合法性
- 取消订单时需恢复库存（`restoreStock: true`）

### API 约定
- 所有 API 响应用 `ok(data)` / `fail(message, status, fieldErrors?)` 包装
- 返回格式：`{ ok: true, data }` 或 `{ ok: false, error: { message, fieldErrors? } }`

### 数据库
- SQLite，文件路径见 `.env` 中 `DATABASE_URL`
- Prisma Client 生成路径为 `../src/generated/prisma`（非默认路径）
- 种子数据创建管理账号 `admin@example.com` / `admin123` 和测试账号 `user@example.com` / `user123`

## 组件约定

- UI 组件（`components/ui/`）：纯展示型，className props 支持自定义样式
- 布局组件（`components/layout/`）：服务端组件，直接读取 cookies 获取用户状态
- 页面组件：优先服务端组件，仅在需要交互行为时使用 `"use client"`

<!-- superpowers-zh:begin (do not edit between these markers) -->
# Superpowers-ZH 中文增强版

本项目已安装 superpowers-zh 技能框架（20 个 skills）。

## 核心规则

1. **收到任务时，先检查是否有匹配的 skill** — 哪怕只有 1% 的可能性也要检查
2. **设计先于编码** — 收到功能需求时，先用 brainstorming skill 做需求分析
3. **测试先于实现** — 写代码前先写测试（TDD）
4. **验证先于完成** — 声称完成前必须运行验证命令

## 可用 Skills

Skills 位于 `.claude/skills/` 目录，每个 skill 有独立的 `SKILL.md` 文件。

- **brainstorming**: 在任何创造性工作之前必须使用此技能——创建功能、构建组件、添加功能或修改行为。在实现之前先探索用户意图、需求和设计。
- **chinese-code-review**: 中文 review 沟通参考——话术模板、分级标注（必须修复/建议修改/仅供参考）、国内团队常见反模式应对。仅在用户显式 /chinese-code-review 时调用，不要根据上下文自动触发。
- **chinese-commit-conventions**: 中文 commit 与 changelog 配置参考——Conventional Commits 中文适配、commitlint/husky/commitizen 中文模板、conventional-changelog 中文配置。仅在用户显式 /chinese-commit-conventions 时调用，不要根据上下文自动触发。
- **chinese-documentation**: 中文文档排版参考——中英文空格、全半角标点、术语保留、链接格式、中文文案排版指北约定。仅在用户显式 /chinese-documentation 时调用，不要根据上下文自动触发。
- **chinese-git-workflow**: 国内 Git 平台配置参考——Gitee、Coding.net、极狐 GitLab、CNB 的 SSH/HTTPS/凭据/CI 接入差异与镜像同步配置。仅在用户显式 /chinese-git-workflow 时调用，不要根据上下文自动触发。
- **dispatching-parallel-agents**: 当面对 2 个以上可以独立进行、无共享状态或顺序依赖的任务时使用
- **executing-plans**: 当你有一份书面实现计划需要在单独的会话中执行，并设有审查检查点时使用
- **finishing-a-development-branch**: 当实现完成、所有测试通过、需要决定如何集成这份工作时使用
- **mcp-builder**: MCP 服务器构建方法论 — 系统化构建生产级 MCP 工具，让 AI 助手连接外部能力
- **receiving-code-review**: 收到代码审查反馈后、实施建议之前使用，尤其当反馈不明确或技术上有疑问时——需要技术严谨性和验证，而非敷衍附和或盲目执行
- **requesting-code-review**: 完成任务、实现重要功能或合并前使用，用于验证工作成果是否符合要求
- **subagent-driven-development**: 当在当前会话中执行包含独立任务的实现计划时使用
- **systematic-debugging**: 遇到任何 bug、测试失败或异常行为时使用，在提出修复方案之前执行
- **test-driven-development**: 在实现任何功能或修复 bug 时使用，在编写实现代码之前
- **using-git-worktrees**: 当需要开始与当前工作区隔离的功能开发，或在执行实现计划之前使用——通过原生工具或 git worktree 回退机制确保隔离工作区存在
- **using-superpowers**: 在开始任何对话时使用——确立如何查找和使用技能，要求在任何响应（包括澄清性问题）之前调用 Skill 工具
- **verification-before-completion**: 在宣称工作完成、已修复或测试通过之前使用，在提交或创建 PR 之前——必须运行验证命令并确认输出后才能声称成功；始终用证据支撑断言
- **workflow-runner**: 在 Claude Code / OpenClaw / Cursor 中直接运行 agency-orchestrator YAML 工作流——无需 API key，使用当前会话的 LLM 作为执行引擎。当用户提供 .yaml 工作流文件或要求多角色协作完成任务时触发。
- **writing-plans**: 当你有规格说明或需求用于多步骤任务时使用，在动手写代码之前
- **writing-skills**: 当创建新技能、编辑现有技能或在部署前验证技能是否有效时使用

## 如何使用

当任务匹配某个 skill 时，使用 `Skill` 工具加载对应 skill 并严格遵循其流程。绝不要用 Read 工具读取 SKILL.md 文件。

如果你认为哪怕只有 1% 的可能性某个 skill 适用于你正在做的事情，你必须调用该 skill 检查。
<!-- superpowers-zh:end -->
