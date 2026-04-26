# E_Rust_CLI交付题

## 目标

完善一个名为 `sprint_report` 的 CLI。

## 建议用时

- 建议控制在 `25-35` 分钟。
- 如果明显超时，优先收卷并说明当前进度、未解决点和验证结果。

输入文件每行格式：

`owner|status|points|title`

其中 `status` 只能是：

- `todo`
- `doing`
- `done`
- `blocked`

## 必须实现

命令：

`cargo run -- summary sample.txt`

输出 markdown 摘要，至少包含：

- 总条目数
- blocked 条目数
- done points
- 按 owner 汇总 points

## 要求

- 非法行要报错
- 非法状态要报错
- 错误时返回非零退出码
- 保持 `check.sh` 可运行
