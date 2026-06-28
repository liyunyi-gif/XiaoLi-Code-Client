# Client Execution Panels 测试用例

| 字段 | 内容 |
|---|---|
| 用例编号 | TEST-001 |
| 模块 / 功能点 | Test Results / 命令识别 |
| 用例标题 | bun test 命令应识别为测试命令 |
| 前置条件 | Bash tool args.command='bun test' |
| 测试步骤 | 1. 输入 Bash tool_use；2. 输入成功 tool_result |
| 预期结果 | 生成 TestResult，status=passed |
| 对应需求/设计来源 | FR-007 |
| 优先级 | 高 |
| 用例类型 | 正向 |

| 字段 | 内容 |
|---|---|
| 用例编号 | TEST-002 |
| 模块 / 功能点 | Test Results / 失败结果 |
| 用例标题 | 测试命令 isError=true 应标记 failed |
| 前置条件 | Bash tool args.command='npm test' |
| 测试步骤 | 1. 输入 Bash tool_use；2. 输入 isError=true tool_result |
| 预期结果 | TestResult status=failed，rawOutput 保留 |
| 对应需求/设计来源 | FR-007，异常流程 9.6 |
| 优先级 | 高 |
| 用例类型 | 异常 |

| 字段 | 内容 |
|---|---|
| 用例编号 | TOKEN-001 |
| 模块 / 功能点 | Token Usage / cache token |
| 用例标题 | cache token 应进入累计值 |
| 前置条件 | token store 为 0 |
| 测试步骤 | 1. 输入含 cacheRead/cacheCreation 的 usage；2. 查询累计 |
| 预期结果 | cacheRead/cacheCreation 累计正确 |
| 对应需求/设计来源 | FR-008 |
| 优先级 | 高 |
| 用例类型 | 正向 |

| 字段 | 内容 |
|---|---|
| 用例编号 | ROLLBACK-001 |
| 模块 / 功能点 | Rollback / 快照展示 |
| 用例标题 | snapshot_update 应更新回滚点列表 |
| 前置条件 | rollback store 为空 |
| 测试步骤 | 1. 输入 snapshots；2. 查询 store |
| 预期结果 | 展示 snapshotIndex、label、timestamp |
| 对应需求/设计来源 | FR-009 |
| 优先级 | 高 |
| 用例类型 | 正向 |
