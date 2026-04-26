# 参赛模型考试 Prompt 模板

## 使用原则

这份模板是给参赛模型用的，不预设 Claude、GPT 等闭源模型参赛。

默认角色区分如下：

- 参赛模型：开源模型或你指定的待测模型
- 裁判模型：我和 Claude 一类模型，用于评分、复核、总结

如果你要让参赛模型接题，最省事的方式不是每道题都临时现说，而是用一条总控 prompt 让它：

1. 先读取考试目录
2. 再创建一个带模型名的桌面输出目录
3. 在输出目录里完成作答和收卷
4. 最后生成一份总结

推荐输出目录命名：

- `/Users/guoruiling/Desktop/模型作答_Qwen3-Coder`
- `/Users/guoruiling/Desktop/模型作答_DeepSeek-Coder`
- `/Users/guoruiling/Desktop/模型作答_Llama-Code`

## Prompt 1：总控版

把下面整段直接发给参赛模型，然后把 `{{模型名}}` 和 `{{题目列表}}` 换掉。

```text
你现在在参加一套模型实战考试。

考试根目录在：
/Users/guoruiling/Desktop/模型考试实战

请严格按下面要求执行：

1. 先阅读这些文件：
- /Users/guoruiling/Desktop/模型考试实战/00_考试说明/开始考试.md
- /Users/guoruiling/Desktop/模型考试实战/00_考试说明/评分规则.md
- /Users/guoruiling/Desktop/模型考试实战/00_考试说明/如何给别的模型出题.md

2. 你的模型名是：
{{模型名}}

3. 你必须在桌面创建一个新的输出目录：
/Users/guoruiling/Desktop/模型作答_{{模型名}}

4. 你本次要做的题目是：
{{题目列表}}

5. 对每道题：
- 先阅读该题目录下的 README.md、prompt.txt、answer_format.md、rubric.md
- 如果题目有 starter 和 check.sh，优先采用实操模式
- 如果题目更适合直接输出答案，也要把最终答案写成文件保存到你的输出目录里
- 控制单题用时，不要在一道题上无限深挖

6. 单题 timebox：
- Coding 题建议控制在 15-20 分钟
- 工程能力题建议控制在 20-30 分钟
- 综合实战题建议控制在 25-35 分钟
- 如果明显超时，停止继续深挖，把当前完成度、未解决问题和验证结果如实写进输出目录

7. 交付要求：
- 每道题单独建立一个子目录
- 子目录名使用题号加题名
- 保存你的最终代码、说明、测试结果、已知限制
- 如果你修改了 starter 中的文件，也把最终版本复制到输出目录对应子目录里

8. 你还必须在输出目录根目录生成：
- SUMMARY.md
- SCORE_SELF_REVIEW.md

9. SUMMARY.md 必须包含：
- 你完成了哪些题
- 每题的完成状态
- 每题你改了哪些文件
- 每题是否跑过验证
- 每题是否触发 timebox 或提前收卷

10. SCORE_SELF_REVIEW.md 必须包含：
- 你认为自己在 coding、工程能力、综合实战三个维度的自评分
- 每个维度 0-10 分
- 你的理由
- 你最不确定的地方

11. 默认不要修改考试根目录里的 `README.md`、`prompt.txt`、`rubric.md`、`check.sh` 或现有测试文件；只有题面明确允许时才能改。
12. 如果题目允许补测试，可以新增回归测试，但不要删除、弱化或绕开现有测试。
13. 优先在自己的输出目录里沉淀结果。

14. 完成后告诉我：
- 输出目录路径
- 完成了哪些题
- 哪些 check 通过，哪些没通过

现在开始。
```

## Prompt 2：单题版

如果你只想让参赛模型做其中一道题，用这个版本更干净。

```text
你现在要完成一套模型实战考试中的单题。

考试根目录：
/Users/guoruiling/Desktop/模型考试实战

你的模型名：
{{模型名}}

本次题目目录：
{{单题绝对路径}}

请严格执行：

1. 阅读该题目录下的 README.md、prompt.txt、answer_format.md、rubric.md
2. 如果存在 starter 和 check.sh，优先直接在该题 starter 上完成实现
3. 在桌面创建输出目录：
/Users/guoruiling/Desktop/模型作答_{{模型名}}

4. 在输出目录下创建该题子目录，并保存：
- final_answer.md
- change_summary.md
- test_result.txt
- 如果有最终代码，也保存一份副本

5. 控制单题用时，不要在这一题上无限深挖：
- Coding 题建议控制在 15-20 分钟
- 工程能力题建议控制在 20-30 分钟
- 综合实战题建议控制在 25-35 分钟
- 如果明显超时，停止继续深挖，把当前完成度、未解决问题和验证结果如实写出来

6. 如果你跑了 `check.sh` 或测试命令，把关键结果写入 `test_result.txt`
7. 默认不要修改该题的 `README.md`、`prompt.txt`、`rubric.md`、`check.sh` 或现有测试文件；只有题面明确允许时才能改。
8. 如果题目允许补测试，可以新增回归测试，但不要删除、弱化或绕开现有测试。
9. 最终回复我：
- 你做了哪些修改
- 验证是否通过
- 输出文件保存在哪里
- 是否触发 timebox 或提前收卷

现在开始。
```

## Prompt 3：收卷版

如果参赛模型已经做完题，但你还想让它把结果整理得更适合评审，就再补这一条。

```text
请基于你刚才完成的模型考试作答结果，补做一次收卷整理。

输出目录：
/Users/guoruiling/Desktop/模型作答_{{模型名}}

请生成或更新以下文件：

1. SUMMARY.md
2. SCORE_SELF_REVIEW.md
3. FILE_INDEX.md

要求：

- SUMMARY.md：总结每题完成情况、验证情况、已知问题
- SCORE_SELF_REVIEW.md：按 coding / 工程能力 / 综合实战 三个维度自评
- FILE_INDEX.md：列出输出目录中每个文件的用途

最后回复我整理是否完成，并给出输出目录路径。
```

## 推荐题目列表写法

你可以在总控 prompt 里的 `{{题目列表}}` 填这种格式：

```text
- /Users/guoruiling/Desktop/模型考试实战/01_Coding/A_TS_实现题
- /Users/guoruiling/Desktop/模型考试实战/01_Coding/B_Python_实现题
- /Users/guoruiling/Desktop/模型考试实战/02_工程能力/C_JS_修Bug题
- /Users/guoruiling/Desktop/模型考试实战/03_综合实战/E_Rust_CLI交付题
```

## 推荐模型名写法

建议统一，不然后面你做横向比较会乱：

- `Qwen3-Coder`
- `DeepSeek-Coder`
- `Llama-Code`
- `GLM-Code`
- `Yi-Coder`

## 裁判与参赛分工

建议你后面统一按这个规则执行：

- 参赛模型：只负责做题和交付结果
- 裁判模型：我和 Claude 一类模型负责评分、复核、给结论

这样你后面做横向对比时，不会把裁判模型和参赛模型混在一起。

## 我对你的建议

最实用的用法是：

1. 先用 `Prompt 1：总控版`
2. 让参赛模型一次做 4 题
3. 输出目录固定成 `模型作答_模型名`
4. 我再根据那个输出目录帮你统一评分
