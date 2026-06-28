# Client Control Panels 测试用例

| 字段 | 内容 |
|---|---|
| 用例编号 | PLAN-001 |
| 模块 / 功能点 | Plan / 状态更新 |
| 用例标题 | plan approval request 应使计划进入 awaitingApproval |
| 前置条件 | plan store inactive |
| 测试步骤 | 1. 输入 plan approval request；2. 查询 plan store |
| 预期结果 | mode=awaitingApproval，content 保留 |
| 对应需求/设计来源 | FR-003 |
| 优先级 | 高 |
| 用例类型 | 正向 |

| 字段 | 内容 |
|---|---|
| 用例编号 | PERM-001 |
| 模块 / 功能点 | Permission / 请求展示 |
| 用例标题 | permission_request 应设置 activeRequest |
| 前置条件 | permission store 为空 |
| 测试步骤 | 1. 输入 permission request；2. 查询 activeRequest |
| 预期结果 | toolName、reason、argsSummary 可展示 |
| 对应需求/设计来源 | FR-011 |
| 优先级 | 高 |
| 用例类型 | 正向 |

| 字段 | 内容 |
|---|---|
| 用例编号 | SESSION-001 |
| 模块 / 功能点 | Session / 会话列表 |
| 用例标题 | session list update 应更新历史会话 |
| 前置条件 | session store 为空 |
| 测试步骤 | 1. 输入 sessions；2. 查询 store |
| 预期结果 | sessions 数量和 id 正确 |
| 对应需求/设计来源 | FR-012 |
| 优先级 | 中 |
| 用例类型 | 正向 |

| 字段 | 内容 |
|---|---|
| 用例编号 | MCP-001 |
| 模块 / 功能点 | MCP / 状态展示 |
| 用例标题 | mcp_update 应更新 server 和 toolCount |
| 前置条件 | mcp store 为空 |
| 测试步骤 | 1. 输入 mcp status；2. 查询 store |
| 预期结果 | servers 和 toolCount 正确 |
| 对应需求/设计来源 | FR-013 |
| 优先级 | 中 |
| 用例类型 | 正向 |
