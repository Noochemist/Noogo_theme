# 下一步任务

> 更新于：2026-12-16

> 项目级的下一步任务索引。具体执行以 OpenSpec change 的 tasks.md 为准。

## 待办

| 优先级 | 任务 | 对应 change | 说明 |
|---|---|---|---|
| 高 | 建立 m00 基线 change，固化现有行为规格 | `m00-hugomedia-baseline` | 双管理机制正式接管的第一个 change |
| 高 | zhihu 风格模板接线 | `m01-style-template-wiring` | 按 xhs 接线范式推进 |
| 高 | medium 风格模板接线 | `m01-style-template-wiring` | 含风格特有布局差异 |
| 中 | wechat 风格模板接线 | `m01-style-template-wiring` | |
| 中 | quora 风格模板接线 | `m01-style-template-wiring` | |
| 中 | 多风格切换 + 响应式断点全量验证 | `m02-style-verification` | Lighthouse + 无障碍一并验证 |
| 低 | 确定测试总体方案 | `m03-testing-and-docs` | 现阶段 `tests.bak/`、`docs.bak/` 仍为备份 |

## 依赖

- m01 依赖 m00 基线的接入约定与编码规范（`hugo_coding_conventions.md`、`swup.knowhow.md`）。
- m02 依赖 m01 完成四风格接线。
- m03 依赖用户确定测试总体方案。