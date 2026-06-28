# Client 版本 Coding Agent 技术选型文档

## 1. 文档定位

本文基于以下已完成文档：

- `doc/需求文档.md`
- `doc/前端逻辑架构文档.md`
- `doc/现有项目细节记忆.md`

目标是在**保持后端架构与后端逻辑代码完全不变**的前提下，为 client 版本 Coding Agent 选择前端技术栈与周边工具。

本文只覆盖 client / 前端 / 适配层相关选型，不重新选择或替换现有 Agent、LLM、Tool、Permission、Session、FileHistory、MCP、Memory、Hooks 等后端模块。

## 2. 选型约束

### 2.1 强约束

1. **后端逻辑不变**：不得要求改动现有 `src/agent`、`src/llm`、`src/tools`、`src/permissions`、`src/session`、`src/filehistory`、`src/mcp`、`src/compact`、`src/memory` 等后端核心逻辑。
2. **TypeScript 优先**：当前项目已使用 TypeScript，client 版本继续保持类型一致。
3. **React 生态延续**：当前 TUI 已基于 Ink + React；client 版本继续选择 React，降低迁移认知成本。
4. **事件驱动展示**：前端主要消费现有 AgentEvent 与工具结果，不主动侵入后端业务对象。
5. **安全语义复用**：权限确认、计划审批、回滚确认不得绕过后端现有流程。
6. **增量落地**：先实现可视化展示和适配层，再逐步增强 CodeGraph、diff、测试结果解析等能力。

### 2.2 技术参考来源

已通过 Context7 查询当前文档：

- React 官方文档：用于确认组件状态、状态提升、纯组件、派生状态与 memoization 原则。
- Vite 官方文档：用于确认 React + TypeScript SPA 脚手架、dev server、HMR、production build 形态。
- Zustand 官方文档：用于确认 TypeScript store、selector、persist/devtools 等轻量状态管理方式。

## 3. 总体选型结论

| 领域 | 推荐选型 | 结论 |
|---|---|---|
| 前端 UI 框架 | React | 沿用当前 React 心智，与 Ink/TUI 代码认知一致 |
| 语言 | TypeScript | 与现有项目一致，便于共享类型与 ViewModel 契约 |
| 构建工具 | Vite | 适合 React + TS SPA，开发启动快，HMR 简洁 |
| 状态管理 | Zustand | 轻量、selector 友好，适合事件驱动 dashboard 状态 |
| UI 形态 | Web SPA 优先 | 最适合多面板可视化展示；桌面壳可作为后续包装 |
| 样式方案 | CSS Modules + CSS Variables | 简单、稳定、无需引入重型设计系统 |
| 图标 | 内联 SVG / 轻量图标集 | 控制依赖规模，满足 dashboard 基础图标 |
| 代码 diff 展示 | 自研轻量 diff viewer 优先 | 避免第一阶段引入重型编辑器；数据来自 git diff/FileHistory/工具输出 |
| CodeGraph 展示 | 第一阶段文本/列表/预留图面板 | 当前后端无 CodeGraph 模块，不伪造图数据 |
| 测试框架 | 保留 Bun test；client 可补充组件测试 | 不影响现有测试体系，后续按需添加 UI 测试 |
| 适配方式 | 事件适配层 + ViewModel store | 不改后端逻辑，集中处理事件到 UI 状态的转换 |
| 后端桥接 | 进程内 bridge 优先，必要时再事件流服务 | 第一阶段降低风险，避免暴露本地文件/命令 HTTP API |

## 4. 前端 UI 框架选型

## 4.1 候选方案

### 方案 A：React

优点：

- 当前项目已经使用 React 思维构建 Ink TUI。
- 现有 `src/tui` 组件可提供状态编排和交互设计参考。
- React 适合构建多面板、状态驱动 dashboard。
- 官方推荐通过组件树、状态提升、props 与 selector 式拆分维护 UI。

缺点：

- 与当前 Ink 组件不能直接复用 DOM 渲染代码，需要重新实现 Web UI 组件。

### 方案 B：Vue

优点：

- 单文件组件组织清晰。
- 响应式系统易用。

缺点：

- 与当前 React/Ink 项目生态割裂。
- 需要额外引入不同心智模型。

### 方案 C：继续增强 Ink TUI

优点：

- 改造成本最低。
- 不需要浏览器环境。

缺点：

- 难以满足“可视化展示计划、已读文件、CodeGraph、diff、测试结果、token 成本、回滚点”的多面板体验。
- 终端对图形化 CodeGraph、diff、布局和交互限制较大。

## 4.2 结论

选择 **React**。

理由：

1. 与现有技术栈连续。
2. 适合复杂 dashboard。
3. TypeScript 支持成熟。
4. 后续可扩展为 Web、Electron 或 Tauri 桌面壳。
5. 当前 React 文档强调组件纯度、状态提升、派生状态和 selector 式使用，适合本项目“事件 → ViewModel → UI”的结构。

## 5. 构建工具选型

## 5.1 候选方案

### 方案 A：Vite

优点：

- 官方 React + TypeScript 模板成熟。
- dev server 和 HMR 体验好。
- 生产构建简单。
- SPA 项目配置轻量。
- 与 TypeScript、ESM、现代浏览器开发方式契合。

缺点：

- 若最终做桌面端，还需要额外桌面壳集成。

### 方案 B：Next.js

优点：

- 路由、SSR、API Routes 能力完整。

缺点：

- 本项目主要是本地 Agent dashboard，不需要 SSR。
- API Route 可能诱导把本地文件和命令能力暴露为 HTTP API，增加安全边界复杂度。
- 技术重量高于当前需求。

### 方案 C：手写 Bun + React 构建

优点：

- 与当前 Bun runtime 一致。

缺点：

- 前端工程能力、HMR、生态工具不如 Vite 直接。
- 增加维护成本。

## 5.2 结论

选择 **Vite**。

理由：

1. 适合 React + TypeScript SPA。
2. 开发启动快，HMR 简洁。
3. 官方模板只需 `@vitejs/plugin-react` 级别配置。
4. 不引入 SSR/API 层复杂度。
5. 与本项目“client 可视化展示”目标匹配。

## 6. 状态管理选型

## 6.1 候选方案

### 方案 A：React 内置 useState/useReducer/useContext

优点：

- 零依赖。
- 适合小型组件状态。

缺点：

- 本项目多面板共享状态较多：工具时间线、token、diff、read files、rollback、permission、plan 等。
- 大量 Context 容易导致组件重渲染和状态拆分复杂。

### 方案 B：Zustand

优点：

- 轻量。
- TypeScript 使用方式简洁。
- 支持 selector，组件可订阅局部状态，减少无关重渲染。
- 支持 devtools、persist 等中间件。
- 适合 dashboard 型 UI 状态。

缺点：

- 需要定义 store 边界，避免变成全局大对象。

### 方案 C：Redux Toolkit

优点：

- 强规范、devtools 成熟。
- 适合大型复杂状态。

缺点：

- 对本项目第一阶段偏重。
- boilerplate 和概念较多。

## 6.2 结论

选择 **Zustand**。

理由：

1. 前端状态主要是 AgentEvent 派生的 ViewModel，Zustand 足够表达。
2. selector 可让 Conversation、Tool Timeline、Token、Diff 等面板只订阅自身需要的数据。
3. TypeScript 类型定义直接，符合当前项目风格。
4. 可选 persist 仅用于 UI 偏好，而不持久化后端业务事实。

## 7. UI 形态选型

## 7.1 候选方案

### 方案 A：Web SPA

优点：

- 最适合多面板 dashboard。
- diff、图、列表、时间线、弹窗等展示能力强。
- 可作为桌面壳的基础。
- 与 React + Vite 契合。

缺点：

- 本地文件/命令能力需要安全 bridge，不能直接暴露。

### 方案 B：桌面应用优先

优点：

- 更接近本地工具使用场景。
- 可封装本地能力。

缺点：

- 第一阶段引入桌面壳复杂度过高。
- 需要额外解决打包、更新、权限和平台差异。

### 方案 C：TUI 增强

优点：

- 最小改动。

缺点：

- 难以满足界面化和可视化诉求。

## 7.2 结论

选择 **Web SPA 优先**。

实现策略：

1. 第一阶段设计为 Web SPA。
2. 后端逻辑不变，通过适配层接入现有 Agent 事件。
3. 若后续需要桌面化，可将 Web SPA 包装进桌面壳，但不改变前端核心架构。

## 8. 样式与视觉方案选型

## 8.1 候选方案

### 方案 A：CSS Modules + CSS Variables

优点：

- 轻量。
- 无运行时依赖。
- 组件样式隔离。
- CSS Variables 方便主题和状态色。

缺点：

- 需要自行沉淀基础组件样式。

### 方案 B：Tailwind CSS

优点：

- 开发速度快。
- 原子类适合快速布局。

缺点：

- 需要引入额外工程配置。
- 当前项目没有 Tailwind 基础。

### 方案 C：组件库

优点：

- 表格、弹窗、按钮等开箱即用。

缺点：

- 视觉风格容易模板化。
- 增加依赖和定制成本。

## 8.2 结论

选择 **CSS Modules + CSS Variables**。

理由：

1. 第一阶段组件数量可控。
2. 可塑造符合 Coding Agent 的工程感界面。
3. 不引入重型 UI 框架。
4. 有利于后续独立设计系统沉淀。

## 9. Diff 展示选型

## 9.1 候选方案

### 方案 A：自研轻量 diff viewer

展示能力：

- 文件列表。
- 统一 diff 文本。
- 行级新增/删除/上下文样式。
- 统计信息。

优点：

- 依赖少。
- 第一阶段足够。
- 与数据来源解耦。

缺点：

- 不具备完整编辑器体验。

### 方案 B：引入大型代码编辑器组件

优点：

- 展示能力强。
- 可扩展高级交互。

缺点：

- 依赖重。
- 第一阶段超出需求。

## 9.2 结论

选择 **自研轻量 diff viewer 优先**。

原则：

- 第一阶段只展示，不编辑。
- 数据可来自 git diff、FileHistory 比对或工具输出。
- 后续如果需要高级审查能力，再评估引入更强组件。

## 10. CodeGraph 展示选型

## 10.1 当前约束

当前代码阅读未发现独立 CodeGraph 后端模块。因此不能在本次 client 改造中假设已有结构化图数据。

## 10.2 选型结论

第一阶段采用 **预留 CodeGraph 面板 + 文本/列表展示 + 空状态**。

展示策略：

1. 如果 MCP 或命令输出明确返回 CodeGraph 查询结果，则展示原始输出和摘要。
2. 如果输出中存在节点/边结构，则适配层可转换为简单图数据。
3. 如果没有数据，则显示空状态：“当前后端未产生 CodeGraph 查询结果”。
4. 不为展示 CodeGraph 而修改 Agent 核心逻辑。

## 11. 测试结果展示选型

## 11.1 数据来源

测试结果来自现有 `Bash` 工具事件，不改测试执行后端。

## 11.2 识别方式

适配层通过命令文本识别测试命令，例如：

- `bun test`
- `npm test`
- `npm run test`
- `pnpm test`
- `yarn test`
- `go test`
- `pytest`
- `vitest`
- `jest`

## 11.3 展示策略

- 能识别成功/失败时，展示 `passed` / `failed`。
- 无法可靠识别时，展示 `unknown`，并保留原始输出。
- 不让解析失败影响 Agent 主流程。

## 12. Token 成本展示选型

## 12.1 数据来源

使用现有 `usage` 事件：

- input tokens
- output tokens
- cache read input tokens
- cache creation input tokens

## 12.2 成本估算

第一阶段默认只展示 token 数。

成本金额估算作为可选增强，需要额外价格配置来源。若没有价格配置，不展示或显示“未配置价格”。

## 13. 后端桥接方式选型

## 13.1 候选方案

### 方案 A：进程内 bridge

前端 dev/runtime 与现有 Agent 在同一受控进程内通信，bridge 只负责事件转发与动作适配。

优点：

- 不暴露本地文件和命令 HTTP API。
- 最符合“后端逻辑不变”。
- 可复用现有 App 中的编排方式。

缺点：

- 浏览器独立访问时需要 dev/runtime 包装。

### 方案 B：本地 WebSocket / SSE 事件流服务

优点：

- 适合浏览器实时消费事件。
- 多端连接更自然。

缺点：

- 需要设计安全边界。
- 容易被误用为通用本地执行 API。

### 方案 C：HTTP REST API

优点：

- 实现常见。

缺点：

- 不适合高频流式事件。
- 对本地文件和命令能力的安全边界压力最大。

## 13.2 结论

选择 **进程内 bridge 优先，必要时再封装受限事件流服务**。

第一阶段建议：

- 先抽象 `AgentEventAdapter` 与 `ClientBridge`。
- bridge 不改变 Agent 行为，只订阅事件、提交用户动作。
- 若需要浏览器页面，可由受控本地 runtime 提供静态页面和事件流，但命令/文件能力仍必须经过现有 Agent/Permission 流程。

## 14. 测试工具选型

## 14.1 现有测试

当前项目使用 `bun test`，已有较多后端测试。

## 14.2 client 测试策略

第一阶段保持 `bun test` 作为主测试命令。

新增测试建议：

1. 适配层纯函数测试：AgentEvent → ViewModel。
2. store reducer/action 测试。
3. 关键组件渲染测试。
4. 端到端 UI 测试作为后续增强。

## 15. 推荐依赖分层

### 15.1 生产依赖

- React
- React DOM
- Zustand

### 15.2 开发依赖

- Vite
- React plugin
- TypeScript 类型包
- 组件测试工具（后续按实际落地确认）

### 15.3 暂不引入

第一阶段暂不引入：

- 重型 UI 组件库。
- 大型代码编辑器。
- 复杂图可视化库。
- 服务端渲染框架。
- 全量 Redux 体系。

## 16. 风险与应对

| 风险 | 影响 | 应对 |
|---|---|---|
| 后端事件不足以支撑某些面板 | CodeGraph/diff 可能缺数据 | 使用派生、空状态、预留契约 |
| App 现有 UI 与后端编排耦合 | 抽取 client 难度增加 | 新增适配层，避免直接改核心后端 |
| 本地文件/命令能力暴露 | 安全风险 | bridge 必须复用 PermissionChecker 与现有工具流程 |
| diff/test 输出格式多样 | 解析不稳定 | 解析失败降级为 raw output |
| 状态过度集中 | 维护困难 | Zustand store 按领域拆分 |
| 图可视化过早复杂化 | 延误主线 | CodeGraph 第一阶段做预留和文本展示 |

## 17. 最终选型摘要

最终推荐：

```text
UI 框架：React
语言：TypeScript
构建工具：Vite
状态管理：Zustand
UI 形态：Web SPA 优先
样式：CSS Modules + CSS Variables
Diff：自研轻量 viewer
CodeGraph：预留面板 + 文本/列表/空状态
测试：保留 Bun test，新增适配层与组件测试
Bridge：进程内 bridge 优先，必要时受限事件流
```

该选型满足：

- 后端不变。
- React/TS 技术延续。
- 支持多面板可视化。
- 支持增量实现。
- 安全边界清晰。
