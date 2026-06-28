# Client 事件适配层测试用例

| 字段 | 内容 |
|---|---|
| 用例编号 | ADAPT-001 |
| 模块 / 功能点 | AgentEventAdapter / 文本流 |
| 用例标题 | stream_text 应追加到 streamingText |
| 前置条件 | 初始化 client store |
| 测试步骤 | 1. 输入 stream_text 事件；2. 调用 adapter；3. 读取 conversation store |
| 预期结果 | streamingText 包含事件文本 |
| 对应需求/设计来源 | FR-001，前端逻辑架构 5.2 |
| 优先级 | 高 |
| 用例类型 | 正向 |

| 字段 | 内容 |
|---|---|
| 用例编号 | ADAPT-002 |
| 模块 / 功能点 | ToolEventAdapter / tool_use |
| 用例标题 | tool_use 应生成 running 工具调用记录 |
| 前置条件 | 初始化 tool store |
| 测试步骤 | 1. 输入 tool_use；2. 调用 adapter；3. 查询 toolCalls |
| 预期结果 | 生成对应 toolId 记录，状态为 running |
| 对应需求/设计来源 | FR-010，前端逻辑架构 5.5 |
| 优先级 | 高 |
| 用例类型 | 正向 |

| 字段 | 内容 |
|---|---|
| 用例编号 | ADAPT-003 |
| 模块 / 功能点 | TokenAdapter / usage |
| 用例标题 | usage 事件应累计 token |
| 前置条件 | token store 为 0 |
| 测试步骤 | 1. 输入 usage；2. 调用 adapter；3. 查询 token store |
| 预期结果 | 当前回合和累计 token 均正确增加 |
| 对应需求/设计来源 | FR-008，前端逻辑架构 5.10 |
| 优先级 | 高 |
| 用例类型 | 正向 |

| 字段 | 内容 |
|---|---|
| 用例编号 | ADAPT-004 |
| 模块 / 功能点 | AgentEventAdapter / error |
| 用例标题 | error 事件应进入错误状态 |
| 前置条件 | 初始化 run store |
| 测试步骤 | 1. 输入 error；2. 调用 adapter |
| 预期结果 | run status 为 error，conversation error 有内容 |
| 对应需求/设计来源 | NFR-002，异常流程 9.1 |
| 优先级 | 中 |
| 用例类型 | 异常 |
