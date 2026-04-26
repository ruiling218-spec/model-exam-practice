# J_线上兼容重构题

## 目标

完成一个真实上线模块的兼容重构。`buildReleaseRollup` 目前同时服务 CLI 汇总和 dashboard widget，两边都依赖它的返回结构、warning 文案、warning 顺序和 owner 排序规则。

## 建议用时

- 建议控制在 `20-30` 分钟。
- 如果明显超时，优先收卷并说明当前进度、未解决点和验证结果。

当前 starter 的问题不是“不能跑”，而是一次半完成的重构把行为兼容性和代码质量都打坏了。你的任务是把它修成一个可交付的兼容重构，而不是只让几个测试侥幸通过。

## 要求

1. 保持 `buildReleaseRollup(records, options?)` 的 public API 不变。
2. 保持返回结构、warning 文案、warning 顺序、owner 排序规则不变。
3. 不能原地改写调用方输入数组。
4. 让 `quality` 和 `test` 都变绿。
5. `buildReleaseRollup` 主函数体在最终版本里要控制在 `75` 行以内。
6. 至少补三个 characterization / regression tests，再进行或完成重构。
7. 不要通过关闭质量闸门、删测试、改 public API 来绕过题目。

## 交付

- 修改 `starter/src/build_release_rollup.js`
- 可根据需要补辅助模块和测试
- 保持 `check.sh` 可运行
