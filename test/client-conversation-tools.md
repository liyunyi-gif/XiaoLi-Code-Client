# Client Conversation / Tool Timeline 测试用例

| 字段 | 内容 |
|---|---|
| 用例编号 | CHAT-001 |
| 模块 / 功能点 | Conversation / 消息提交 |
| 用例标题 | 用户消息应进入消息列表 |
| 前置条件 | conversation store 为空 |
| 测试步骤 | 1. addMessage user；2. 查询 messages |
| 预期结果 | messages 包含 user 消息 |
| 对应需求/设计来源 | FR-001 |
| 优先级 | 高 |
| 用例类型 | 正向 |

| 字段 | 内容 |
|---|---|
| 用例编号 | TOOL-001 |
| 模块 / 功能点 | Tool Timeline / 状态更新 |
| 用例标题 | tool_result 应将 running 工具更新为 success |
| 前置条件 | 已存在 running 工具调用 |
| 测试步骤 | 1. 输入 tool_result isError=false；2. 查询工具状态 |
| 预期结果 | 状态为 success，记录 elapsed 和 output |
| 对应需求/设计来源 | FR-010 |
| 优先级 | 高 |
| 用例类型 | 正向 |

| 字段 | 内容 |
|---|---|
| 用例编号 | TOOL-002 |
| 模块 / 功能点 | Tool Timeline / 错误状态 |
| 用例标题 | tool_result isError=true 应标记 error |
| 前置条件 | 已存在 running 工具调用 |
| 测试步骤 | 1. 输入 tool_result isError=true；2. 查询工具状态 |
| 预期结果 | 状态为 error，输出摘要保留 |
| 对应需求/设计来源 | FR-010，异常流程 9.2 |
| 优先级 | 高 |
| 用例类型 | 异常 |
