# B_Python_实现题

## 目标

实现 `extract_actions(markdown: str) -> dict`，把 markdown 中的任务行提取成结构化结果。

## 建议用时

- 建议控制在 `15-20` 分钟。
- 如果明显超时，优先收卷并说明当前进度、未解决点和验证结果。

## 解析范围

只解析形如 `- [ ] ...` 或 `- [x] ...` 的 checkbox 行。

## 需要提取

- `text`
- `owner`
- `due`
- `priority`
- `completed`

## 标签规则

- 负责人：`@owner`
- 截止日期：`due:YYYY-MM-DD`
- 优先级：`#p1`、`#p2`、`#p3`

未完成任务如果缺失 owner 或 due，要写入 `warnings`。

## warnings 约束

- `warnings` 必须保持输入顺序。
- 缺失 owner 时，使用精确格式：`Missing owner for: <text>`
- 缺失 due 时，使用精确格式：`Missing due date for: <text>`
- 同一条未完成任务如果同时缺 owner 和 due，需要分别产出两条 warning。

## 交付

- 修改 `starter/extract_actions.py`
- 不要改函数名
- 保持 `check.sh` 可运行
