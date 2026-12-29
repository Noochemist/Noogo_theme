---
session_id: "002-propose-m00-06-markdown-mindmap"
project_root: "/Users/schore/zscodes/Noogo_theme"
agent: "DeepSeek-V4-Pro"
git_branch: "main"
git_commit: "82aa14d"
changes: ["m00-06-markdown-mindmap"]
---

# propose m00-06-markdown-mindmap

- **时间**：2026-12-29
- **模型**：DeepSeek-V4-Pro
- **耗时**：约 20 分钟

### 用户输入

"添加Markdown格式思维导图的功能，推荐用Markmap。分析一下思路，Propose。记录会话。"

### 模型输出

- **实现思路分析**：本主题已建立 KaTeX / Mermaid 的「按需 loader + 本地打包 vendor + 双路径渲染」成熟范式（`features/katex.html`、`features/mermaid.html`）。Markmap 思维导图属于同类「客户端渲染、按需加载」能力，直接复用该范式即可，零新架构成本。选型上放弃 `markmap-autoloader`（一行自动渲染但无法按需注入、无法随 SPA 换页重渲染、暗色配色难注入），改用 `markmap-lib`（Transformer，Markdown → 树数据）+ `markmap-view`（Markmap.create 渲染）全控制方式，与既有自控范式一致。
- **触发方式**：优先沿用「代码块标记」之外更契合思维导图语义的 `mindmap` 短代码，尖括号调用让 `.Inner` 保留原始 Markdown 嵌套列表，loader 读取后经 Transformer 渲染为可交互 SVG。
- **生成 OpenSpec 变更**：创建变更目录 `openspec/changes/m00-06-markdown-mindmap/`，按 spec-driven schema 产出四个规划 artifacts——`proposal.md`（动机与影响）、`specs/mind-map/spec.md`（新增 `mind-map` 能力的 6 条需求：短代码容器、按需 loader、双路径渲染与防重、Markmap 渲染、明暗配色、资源路径安全注入）、`design.md`（6 项技术决策与风险）、`tasks.md`（6 组实施与验证任务）。

### 改动文件

- `openspec/changes/m00-06-markdown-mindmap/.openspec.yaml`（已有：schema spec-driven）
- `openspec/changes/m00-06-markdown-mindmap/proposal.md`（新增）
- `openspec/changes/m00-06-markdown-mindmap/specs/mind-map/spec.md`（新增）
- `openspec/changes/m00-06-markdown-mindmap/design.md`（新增）
- `openspec/changes/m00-06-markdown-mindmap/tasks.md`（新增）

### 验证结果

- `openspec validate "m00-06-markdown-mindmap" --strict` 通过，返回「Change 'm00-06-markdown-mindmap' is valid」。
- 四个规划 artifacts 齐备且互相引用一致：proposal 声明新能力 `mind-map`，specs 为纯 ADDED 需求（含 Purpose），tasks 按依赖排序、每条含验证方式。

### 遗留问题

- 无（markmap 具体版本号留待实现阶段确定，已记入 design.md 的 Open Questions，不影响 spec 与任务拆分）。

### 下一步

- 待用户确认提案后进入实现阶段（`openspec apply "m00-06-markdown-mindmap"`）。