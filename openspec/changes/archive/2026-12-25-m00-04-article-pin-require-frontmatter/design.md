# Design

## Context

四个列表页模板（home / section / taxonomy / term）当前在根级直接 `{{- $pager := .Paginate site.RegularPages }}` 或 `.Paginate .Pages`，风格 partial 只消费分页后的页集；四个 RSS 模板各自 `site.RegularPages` / `.RegularPages` 后直接 `range`。主题特性开关统一挂在 `[params.features]`（见 `HugoMedia/hugo.toml`），功能 CSS 按开关在 `layouts/_partials/head/css.html` 中按需打包。卡片模板仅一份 `card-xhs.html`，其样式在 `assets/css/styles/xhs.css`。动机见 proposal.md - Why。

## Goals / Non-Goals

**Goals:**

- 让四个列表页在 `.Paginate` 之前统一完成「置顶排序（pin / pin_all）+ 无 front matter 过滤」，四个 RSS 输出同样过滤，逻辑只写一份。
- 置顶徽标作为 xhs 卡片组件的一部分，复用现有 `.xhs-card` 容器，不新增功能 CSS 开关。

**Non-Goals:**

- 不新增 `pin` / `pin_all` 的功能开关（两者是 front matter 变量而非布尔开关，文章声明即生效）；不改变 `.Paginate` 的分页尺寸与路径；不重构卡片整体结构；不做「完全禁止无 front matter 页面被 Hugo 构建」的深度拦截（见 Risks）。

## Decisions

**决策 1：新增共享 partial `content/list-pages.html`，四个列表页与四个 RSS 统一调用。**

- 方案 A（选定）：partial 接收一个页集，返回「过滤 + 排序」后的页集，列表页在 `.Paginate` 前调用、RSS 在 `range` 前调用。
  - 理由：逻辑单一来源，避免 8 个模板各写一份；RSS 因此与列表页共享置顶排序与过滤，置顶文章在 feed 中靠前，行为一致且符合直觉。
- 方案 B（备选）：各模板内联排序/过滤逻辑。
  - 否决理由：8 处重复，后续维护易漂移。

**决策 2：置顶排序用「有效置顶值计算 + 拆分 + `sort` 升序 + 拼接」，由 `content/pin-value.html` 统一计算有效置顶值。**

- 新增 `content/pin-value.html`，返回 `dict{pinned, value}`：`pinned` 判定本页是否声明 `pin`，或本页/任一语言关联文章（`.AllTranslations`）是否声明 `pin_all`；`value` 取 min(本页 `pin`，本页及各语言关联文章 `pin_all`)。
  - 理由：`pin_all` 需要跨语言取最小值，`.ByParam` 只能按单篇单参数排序，无法覆盖「关联翻译一并置顶」；统一用 partial 计算有效值，排序与徽标共用同一判定，避免两处逻辑漂移。
- `content/list-pages.html` 先按有效值把页集拆成「置顶段」与「普通段」；置顶段以 `sort` 按有效值升序（1、2、3 升序），普通段维持 Hugo 默认日期降序；最后 `append` 拼接。
  - 理由：`sort` 对数值型 dict 字段做数值比较；`isset` 能正确识别 `pin: 0` / `pin_all: 0`（0 是合法置顶值，`if .Params.pin` 会把 0 当假值漏掉），故以 dict 的布尔 `pinned` 字段而非数值真值判定。
  - 注意：排序键不可命名为 `value`，Hugo `sort` 会静默忽略该键名导致不排序（经验证 `sort` 对名为 `value` 的 dict 键不生效，而 `v` / `k` / `a` 等键名正常），故置顶段排序用键名 `v`（`sort $pinned "v" "asc"`）。
- 方案 B（备选）：`sort $pages "Params.pin" "asc"` 直接对全体排序。
  - 否决理由：`sort` 对嵌套键路径与「缺失 pin 的页面混排」语义不直观，且需要额外处理缺省页；拆分 + 有效值计算更可控。

**决策 3：front matter 检测用 `os.ReadFile` 读原始文件，检查首段前缀，独立为 `content/has-front-matter.html`。**

- 用 `os.ReadFile .File.Filename` 取原始内容，`trim` 掉首部空白后判断前缀：`---`（YAML）、`+++`（TOML）、`{`（JSON）；命中即视为「有 front matter」。
  - 理由：模板层没有暴露「是否有 front matter」的字段，`.Params` 无法区分「无 front matter」与「空 front matter 块」（且 cascade 等可能注入默认值造成误判）；读原始文件是最精确的判定。
- 方案 B（备选）：用 `with .Params` 或 `.Params` 非空判定。
  - 否决理由：无法区分「无 front matter」与「空 front matter 块」，精度不足。
- 读取失败（`.File` 缺失或文件不可读）时按「有 front matter」处理（不误删文章），保守兜底。

**决策 4：置顶徽标用内联开源 SVG（Lucide `pin`，MIT）+ 文字「pinned」，绝对定位于 `.xhs-card` 右上角。**

- `card-xhs.html` 在 `isset .Params "pin"` 时输出 `<span class="xhs-pin" aria-label="pinned">`，内含内联 Lucide `pin` SVG 与文字；`xhs.css` 给 `.xhs-card` 加 `position: relative`，`.xhs-pin` 绝对定位右上角、圆角药丸样式、`z-index` 覆盖封面。
  - 理由：内联 SVG 无额外依赖、可随 `currentColor` 染色；文字「pinned」同时满足「开源图标」与「特殊版式文字」两项要求，并作为无障碍可读文本。
- 方案 B（备选）：引入图标字体或外链图标库。
  - 否决理由：增加依赖与请求，违背「开源图标优先内联」的轻量原则。

**决策 5：配置说明写入 `[params.features]` 注释与 `requireFrontMatter` 布尔开关。**

- 主题 `hugo.toml` 的 `[params.features]` 末尾新增 `requireFrontMatter = false`，上方注释说明 `pin` 变量（front matter 数字，越小越靠前）与 `requireFrontMatter` 用法；`exampleSite/hugo.toml` 在注释掉的 `[params.features]` 示例中补充对应说明。
  - 理由：`pin` 是 front matter 变量而非布尔开关，用注释说明；`requireFrontMatter` 是开关，按现有 `[params.features]` 风格逐条列出。

## Risks / Trade-offs

- [风险] `os.ReadFile` 会读取每个内容文件的全文，构建期有额外 I/O → 缓解：一次性构建成本，Hugo 构建过程本身已读取内容文件，开销可接受；读取失败按「有 front matter」兜底，不误删文章。
- [风险] 若内容文件位于项目目录之外（如第三方 Hugo 模块提供的内容），`os.ReadFile` 可能读不到 → 缓解：兜底为「有 front matter」，不误删；本主题内容均在站点项目目录内。
- [风险] `.xhs-card` 加 `position: relative` 可能影响现有绝对定位元素 → 缓解：当前卡片内无其他绝对定位元素，改动无回归。
- [取舍] 无 front matter 的文章仅从列表与 RSS 中忽略，页面本身仍会被 Hugo 构建、可通过直接 URL 访问 → 说明：要「完全不构建」需在每页 front matter 写 `_build` 或引入构建级拦截，超出本次范围（见 Non-Goals）。