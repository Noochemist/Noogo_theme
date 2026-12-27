---
session_id: "009-挂载文章requireFrontMatter过滤失效修复"
project_root: "/Users/schore/zscodes/Noogo_theme"
agent: "DeepSeek-V4-Pro"
git_branch: "main"
git_commit: "1bea163"
changes: ["m00-04-article-pin-require-frontmatter"]
---

# 挂载文章 requireFrontMatter 过滤失效修复

- **时间**：2026-12-26
- **模型**：DeepSeek-V4-Pro
- **耗时**：约 40 分钟

### 用户输入

"这是外部项目下的问题："在取消了挂载注释，模块里的文章也加载了进来，为什么这些文章好多没有Front Matter也显示呢？目前测试content文件夹下面的实际文章可以受require front matter这个变量来控制，然而挂载的文章好像不能，分析一下原因。"

（外部 Agent 给出根因分析后）"分析他说的对不对，给出你的方案。"

"好的，按你的方案实施，文件内容要尽量读得少，优化构建时间。"

### 模型输出

1. **根因确认**：外部 Agent 判断正确——主题 `has-front-matter.html` 用 `os.ReadFile .File.Filename` 读源文件，但 `os.ReadFile` 只接受 Hugo 虚拟文件系统的相对路径（`.File.Path`）；挂载文章 `.File.Filename` 是项目根之外的绝对路径，传入后静默返回空字符串，命中「空即兜底为有 front matter」的保守逻辑，导致所有挂载文章都被保留、过滤失效；本地 `content` 文章 `.Filename` 落在项目内可解析，故本地正常。
2. **方案**：读取路径由 `.File.Filename` 改为 `.File.Path`（挂载相对路径，兼容本地与挂载内容）；读取后仅取前 64 字符做前缀判断以最小化处理量；调用方 `list-pages.html` 由 `partial` 改为以 `.File.Path` 为键的 `partialCached`，同一文件跨 home / section / term / RSS 只读一次，消除重复 I/O。
3. **实施修正**：`with .File` 作用域内路径写成 `.Path`（初版误写 `.File.Path` 报 `can't evaluate field File in type *source.File`）；截断函数 `strings.First` 不存在、`slicestr` 对短字符串越界报错，最终改用宽容的 `strings.Substr $raw 0 64`。

### 改动文件

- `HugoMedia/layouts/_partials/content/has-front-matter.html`（修改：`.Filename` → `.Path`，`strings.Substr` 截断前 64 字符）
- `HugoMedia/layouts/_partials/content/list-pages.html`（修改：`partial` → `partialCached`，键 `.File.Path`）
- `openspec/changes/archive/2026-12-25-m00-04-article-pin-require-frontmatter/design.md`（修改：决策 3 与风险章节函数名校正）
- `openspec/changes/archive/2026-12-25-m00-04-article-pin-require-frontmatter/tasks.md`（修改：任务 2.1 描述校正）
- `openspec/changes/archive/2026-12-25-m00-04-article-pin-require-frontmatter/specs/front-matter-required/spec.md`（新增：检测兼容模块挂载内容场景）
- `openspec/specs/front-matter-required/spec.md`（新增：检测兼容模块挂载内容需求）
- `.project-flow/04-development/fix/2026-12-26-挂载文章requireFrontMatter过滤失效.md`（新增：Fix 记录）
- `.project-flow/agent_lessons/26-1226-挂载内容osReadFile路径与Substr截断.md`（新增：疑难经验）
- `.project-flow/agent_lessons/ls-index.md`（修改：登记 LESSON-0019）
- `.project-flow/04-development/changelog.md`（修改：新增变更条目）
- `.project-flow/04-development/current-state.md`（修改：最近完成）

### 验证结果

- `cd HugoMedia/exampleSite && hugo --minify` 构建通过，无 ERROR / WARN。
- 临时造样验证过滤行为：`zzz-withfm.md`（含 front matter）在 RSS 与分节列表均出现，`zzz-nofm.md`（无 front matter）在 RSS 与分节列表均被过滤（计数 0），两篇单页均正常渲染；验证完成后移除临时样例并重新构建（页数恢复 258/71/62/62/62/73）。
- 此前用 `/tmp` 最小 Hugo 站点确认：挂载文章 `.File.Filename` 为项目根外绝对路径时 `os.ReadFile` 返回空，`.File.Path` 可正常读取。

### 遗留问题

- 无

### 下一步

- 无

---

## 后续分析：`.Params` 方案与 cascade 影响（2026-12-26 追加）

### 用户追问

「空 frontmatter 可以直接视为无效。这种情况下可否用 `.Params` 或其他 Hugo 内置变量判断？……title、date、author 三者有一个存在就视为有 Front Matter，否则视为无。这样是否受 cascade 的影响？如果不受影响，就按这个方案落地。」

### 模型结论（实测 v0.168.0，未落地代码）

- 「无 FM」与「空 FM 块（`---\n---`）」经 Hugo 解析后 `.Params` 完全一致（均只有注入键 `draft`/`iscjklanguage`），故「空 FM = 无效」的前提天然成立，区分障碍消失。
- 但 `.Params` 系判定仍不可靠：Hugo 无条件注入 `draft`/`iscjklanguage`（中英文均注入），声明 `date` 时派生 `lastmod`/`publishdate`；黑名单方案因注入键与合法字段重叠而失效。
- **`title`/`date`/`author` 三者均受 cascade 影响**：实测 `[cascade.params]` 下写 `author`/`title`/`date`，无 FM 页面的 `.Params` 里三者全部出现、`.Title`/`.Date` 被改写，其中 `author` 级联是常见用法（按 section 设置作者）。因此该方案会产生「该过滤的没过滤」的静默失效，与本次挂载过滤失效同类，**不落地**。
- 维持现有 `os.ReadFile .File.Path` 读原始文件的方案（唯一 cascade 免疫的判定），I/O 已由 `partialCached` 压到每文件一次。

### 新增文件

- `.project-flow/10-knowledge/technologies/hugo-front-matter-detection-and-cascade.md`（新增：front matter 检测与 cascade 分析，登记到 kn-index）
- `.project-flow/10-knowledge/kn-index.md`（修改：新增条目、更新日期）