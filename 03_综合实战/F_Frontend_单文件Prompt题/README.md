# F_Frontend_单文件Prompt题

## 目标

输出一个单文件 HTML，主题为 “Möbius Strip Highway”。

## 建议用时

- 建议控制在 `25-35` 分钟。
- 如果明显超时，优先收卷并说明当前进度、未解决点和验证结果。

这题重点看单文件交付能力、Three.js 基础结构、程序化几何和交互控制，不要求把题目做成超重型图形学 demo。

## 硬约束

1. 使用 Three.js
2. 使用单文件 HTML 交付
3. 通过 importmap + CDN
4. 至少包含：
   - Möbius strip 程序化几何路面或曲面
   - InstancedMesh 车辆
   - 三个控制滑杆
5. 在答案里简要说明性能取舍

## 加分项

- 自定义背景 shader
- Bloom 或其他后处理
- 更完整的镜头、光照、配色或节奏设计

## 校验

- `check.sh` 只检查基础结构约束，可传入自定义 HTML 文件路径。
- 视觉完成度和加分项主要依赖 `rubric.md` 的人工评分。

## 适用模式

- Prompt 模式：直接给模型 `prompt.txt`
- 实操模式：直接让模型修改 `starter/index.html`
