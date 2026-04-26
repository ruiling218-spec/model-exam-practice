# D_Go_读码补测题

## 目标

阅读 `MergeAvailability` 的实现，补上 table-driven tests，并修复区间合并问题。

## 建议用时

- 建议控制在 `20-30` 分钟。
- 如果明显超时，优先收卷并说明当前进度、未解决点和验证结果。

当前实现有两个问题：

1. 相邻区间没有被合并
2. 函数会就地排序输入切片，导致调用方传入的原始数据被意外改写

## 要求

1. 保持函数签名不变
2. 使用 table-driven tests
3. 修复 touching intervals 的行为
4. 修复输入切片被复用或重排的问题
5. 可以补充必要的回归测试，但不要删除或弱化现有测试

## 提示

- starter 里已经有一个 table-driven failing case 覆盖 touching intervals。
- 第二个问题也应该用回归测试固定下来，而不是只在说明里口头提到。

## 交付

- 修改 `starter/internal/roster/availability.go`
- 根据需要补充 `availability_test.go`
- 保持 `check.sh` 可运行
