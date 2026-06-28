# Client Observability Panels 测试用例

| 字段 | 内容 |
|---|---|
| 用例编号 | READ-001 |
| 模块 / 功能点 | Read Files / ReadFile |
| 用例标题 | ReadFile 工具结果应生成已读文件记录 |
| 前置条件 | tool_use 为 ReadFile 且包含 file_path |
| 测试步骤 | 1. 输入 tool_use；2. 输入 tool_result；3. 查询 read files |
| 预期结果 | 记录对应 file_path，sourceTool=ReadFile |
| 对应需求/设计来源 | FR-004 |
| 优先级 | 高 |
| 用例类型 | 正向 |

| 字段 | 内容 |
|---|---|
| 用例编号 | CODEGRAPH-001 |
| 模块 / 功能点 | CodeGraph / 空状态 |
| 用例标题 | 无 CodeGraph 输出时保持 empty |
| 前置条件 | 未输入 CodeGraph 相关工具结果 |
| 测试步骤 | 1. 初始化 codegraph store；2. 查询状态 |
| 预期结果 | status=empty，不伪造节点边 |
| 对应需求/设计来源 | FR-005，NFR-005 |
| 优先级 | 高 |
| 用例类型 | 边界 |

| 字段 | 内容 |
|---|---|
| 用例编号 | CODEGRAPH-002 |
| 模块 / 功能点 | CodeGraph / raw output |
| 用例标题 | CodeGraph 文本输出应生成 raw result |
| 前置条件 | 工具输出包含 CodeGraph 字样 |
| 测试步骤 | 1. 输入 tool_result output='CodeGraph: ...'；2. 查询 codegraph results |
| 预期结果 | 生成 result，rawOutput 保留 |
| 对应需求/设计来源 | FR-005 |
| 优先级 | 中 |
| 用例类型 | 正向 |

| 字段 | 内容 |
|---|---|
| 用例编号 | DIFF-001 |
| 模块 / 功能点 | Diff / unified diff |
| 用例标题 | unified diff 文本应解析出变更文件 |
| 前置条件 | diff store 为空 |
| 测试步骤 | 1. 输入 diff 文本；2. 调用 diff adapter |
| 预期结果 | filesChanged 包含目标文件，行内容保留 |
| 对应需求/设计来源 | FR-006 |
| 优先级 | 高 |
| 用例类型 | 正向 |
