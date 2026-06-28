# Client Store 测试用例

| 字段 | 内容 |
|---|---|
| 用例编号 | STORE-001 |
| 模块 / 功能点 | ToolStore / upsert |
| 用例标题 | 相同 id 的工具调用应更新而不是重复新增 |
| 前置条件 | tool store 为空 |
| 测试步骤 | 1. upsert id=t1；2. 再次 upsert id=t1；3. 查询列表 |
| 预期结果 | 列表只有一条，字段更新为最新值 |
| 对应需求/设计来源 | FR-010，前端技术架构 8.3 |
| 优先级 | 高 |
| 用例类型 | 边界 |

| 字段 | 内容 |
|---|---|
| 用例编号 | STORE-002 |
| 模块 / 功能点 | TokenStore / resetTurn |
| 用例标题 | resetTurn 只清空当前回合 token，不清空累计 token |
| 前置条件 | 已累计 token |
| 测试步骤 | 1. addUsage；2. resetTurn；3. 查询当前与累计 |
| 预期结果 | 当前回合为 0，累计值保留 |
| 对应需求/设计来源 | FR-008，前端技术架构 8.2 |
| 优先级 | 高 |
| 用例类型 | 边界 |

| 字段 | 内容 |
|---|---|
| 用例编号 | STORE-003 |
| 模块 / 功能点 | PermissionStore / lifecycle |
| 用例标题 | 权限请求设置与清理应正确 |
| 前置条件 | permission store 为空 |
| 测试步骤 | 1. setRequest；2. clearRequest |
| 预期结果 | activeRequest 先有值后为 null |
| 对应需求/设计来源 | FR-011 |
| 优先级 | 高 |
| 用例类型 | 正向 |
