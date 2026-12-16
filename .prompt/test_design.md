# HugMedia 主题测试方案设计（v2 · 依据项目测试规范重构）

> 📅 2026-12-06 重写。本文依据项目已有两份文档重构：
> - 框架流程与质量闭环遵循 [hugomedia-development-and-testing-standard.md](./test_design/hugomedia-development-and-testing-standard.md)（项目测试规范）
> - 测试理论与设计技术参考 [software-testing-methods-and-practices.md](./test_design/software-testing-methods-and-practices.md)（通用方法）
> 保留 v1 的核心技术资产（Feature 开关矩阵、坑点断言、Python 跨平台脚本），并按规范补齐 AC/TC/缺陷/发布/DoD 流程层。
>
> 术语约定：AC=验收标准；TC=测试用例；S0–S4=缺陷严重程度；P0–P2=测试优先级（项目约定，非 ISTQB 强制）。

---

## 0. 文档定位

本方案把「开发完成 → 验证」固化为可重复的质量闭环，目标是：**每条断言有需求来源（AC），每个用例可编号追溯（TC），每次失败可记录可复验（Bug），每个版本可给出发布结论**。

### 0.1 分层模型（金字塔 + 执行成本）

```
        ┌─────────────┐
        │ 验收/人工    │ ← L3：视觉、观感、手势、极端环境（人工清单）
        ├─────────────┤
        │ E2E (Playwright) │ ← L2：SPA 导航、暗黑切换、双向无限滚动、断点
        ├─────────────┤
        │ 集成 (Python 断言) │ ← L1：构建产物契约、多语言、SEO、模板坑点、矩阵
        ├─────────────┤
        │ 单元 (Vitest)     │ ← L0：JS 纯逻辑（term/URL/id 清洗）
        └─────────────┘
```

### 0.2 自动化执行顺序（对齐规范 9.3）

```
静态检查 → Hugo 构建/Pagefind → 单元测试 → 集成断言 → E2E（可选） → 视觉回归（按需） → 汇总报告
```

默认 `npm test` = 静态检查 + 构建 + 单元 + 集成（基线），零新增依赖（Python stdlib + 仓库既有工具）。

---

## 1. 验收标准（AC）——测试的需求来源

### 1.1 规则

- 编号：`AC-[功能缩写]-[三位序号]`（规范 4.2）。
- 用词必须可观察、可判定，禁止「页面正常」「体验良好」。

### 1.2 本轮基线 AC 清单（xhs 风格收尾）

| ID | 验收条件 | 验证方式 |
|---|---|---|
| AC-BUILD-001 | `hugo --gc --minify` 与 `npx pagefind` 零错误；产物关键文件存在 | 自动化 |
| AC-STYLE-001 | `style=xhs` 输出 `xhs.css` 且布局符合 xhs 设计稿 | 自动化+人工 |
| AC-STYLE-002 | 未接线的风格（zhihu 等）回退 xhs 且构建不报错 | 自动化 |
| AC-CONFIG-001 | 19 项 `[params.features]` 缺省值与声明一致，`data-features` 反映开关 | 自动化 |
| AC-PAGE-001 | 首页/文章/列表/分类/标签均可达且含应有关键元素 | 自动化 |
| AC-DIV-001 | 分页在 0、1、n<limit、n=limit、n=limit+1、两页整等场景正确 | 自动化+人工 |
| AC-I18N-001 | 五语首页/文章输出；`lang-target` 三态（对译互链/落回首页/undefined）正确 | 自动化 |
| AC-SPA-001 | swup 双容器存在、SPA 换页后语言块链接按当前文章刷新 | 自动化+E2E |
| AC-SEARCH-001 | Pagefind 索引生成；文章含 `data-pagefind-body`，列表页 `data-pagefind-ignore` | 自动化 |
| AC-TEMP-001 | 零裸 `<table>`；数字开头标题 id 治理；面包屑折叠契约 | 自动化 |
| AC-COMMENT-001 | 文章页含 `#comments` + `data-comments-provider` + 正确 provider 参数 | 自动化 |
| AC-ACC-001 | skip-link、aria、`prefers-reduced-motion` 产物存在；axe 无 serious/critical | 自动化+可选 |
| AC-PERF-001 | Lighthouse 五维 ≥90（基线首页/文章） | 可选（E2E 环境） |

未纳入本轮的（如 analytics 埋点、评论真实登录）在测试范围标注 **上线后人工验证**。

---

## 2. 测试用例规范（TC）

### 2.1 编号与字段（对齐规范 5.1–5.3）

编号：`TC-[模块缩写]-[三位序号]`；模块缩写建议：`BUILD/STYLE/PAGE/DIV/I18N/SPA/SEARCH/TOC/CODE/COMMENT/ACC/PERF/MATRIX`。

必填字段：`Test ID | Title | Related AC | Preconditions | Steps | Test Data | Expected Result | Actual Result | Status | Environment | Notes`。

### 2.2 状态机（对齐规范 6.1）

`Not Run → Pass | Fail | Blocked | N/A`；**Not Run/Blocked 不得统计为 Pass**。

### 2.3 模板（摘录规范 5.4，供人工用例 / Markdown 文档使用——自动化用例直接用脚本实现，脚本头部注释关联 TC ID）

```markdown
## TC-SPA-001：SPA 换页后语言块链接刷新
- 关联验收标准：AC-SPA-001
- 优先级：P0
- 测试类型：功能 / E2E
- 前提条件：基线构建完成；Playwright 可用
- 测试数据：首页 → zh-hans 束页「岳阳楼记」→ 切 en，en 平铺对译页存在
- 预期结果：换页后语言块链接指向当前文章对译页，无残留缓存
- 测试状态：Not Run
```

---

## 3. 测试设计技术在本主题的映射（显式化）

| 技术 | 本主题应用 |
|---|---|
| **等价类划分** | 配置键有效/无效/缺省；语言包 key；`look`/`toc`/`infinite` 等数据属性取值 |
| **边界值分析** | 分页 0、1、2、limit-1、limit、limit+1、两页整；标题 1 字/超长；卡片数每行边界 |
| **决策表** | ★ **Feature 开关矩阵（S0–S3）**：19 项开关 × {on,off}；风格×配置缺失×无效值；评论 term 计算条件 |
| **状态转换** | 暗黑（light↔dark↔auto）、视图网格↔列表、SPA 前进/后退、双向无限滚动状态迁移 |
| **探索性测试** | L3 人工：窗口缩放、禁用 JS、长标题、无图文章、快速连点、5 种风格互切残留 |

---

## 4. Feature 开关状态测试（决策表落地：S0–S3 矩阵）

### 4.1 状态定义

| 状态 | 组合 | 构建数 | 目的 |
|---|---|---|---|
| **S0 基线** | 按主题默认（19 项，analytics=off 其余 on） | 1 | 生产态回归基准；唯一跑 Pagefind |
| **S1 全关** | 全部 false | 1 | 最小壳：无 JS 模块装载、无 CSS/JS 缺失引用、`data-features` 为空 |
| **S2 单开 ×19** | 仅该项 true | 19 | 逐项验证「开关真正接到产物」（核心资产） |
| **S3 单关 ×19**（opt） | 仅该项 false | 19 | 反向验证副作用（spa off 无 swup bundle、comments off 无 #comments） |

执行：`--matrix basic`（S0+S1+S2，21 构建 ≤5min）；`--matrix full`（+S3，≤9min）；all-pairs 列为远期（`pip install allpairspy`）。

### 4.2 构建方法（不污染基线）

- 基线：`hugo --source exampleSite --gc --minify` → `exampleSite/public` → `npx pagefind`（与 `npm run build` 一致）。
- 变体：Hugo 多配置合并 `hugo --config hugo.toml,<overlay> --destination test/reports/build-<variant>`；overlay 只写 `[params.features]` 覆盖；变体不跑 pagefind。

### 4.3 每 Feature 特殊功能测试（基线态断言 + L2 标注）

| Feature（键） | 特殊功能断言（锚点实证坑点） | 层级 |
|---|---|---|
| `darkMode` | `[data-theme]` CSS var 切换规则；`data-config` JSON 含 `dark.defaultMode`；E2E：持久化+auto | L1+L2 |
| `spa` | `#main-content`+`[data-lang-switch]` 双容器；`ignore: [data-no-swup,.lang-switch__item]`；`body.is-page/is-list` | L1+L2 |
| `search` | `/pagefind/` 索引存在；文章 `data-pagefind-body`、列表页 ignore；SPA 双轨高亮钩子 | L1 |
| `toc` | 数字开头 id 不得出现在非法选择器使用处；`.toc-frame`/`.toc-frame-scroll`；`scroll-margin-top` 规则 | L1 |
| `readingTime` | 头信息阅读时长节点；i18n `readingTime` key 五语齐全 | L1 |
| `syntaxHighlight` | `.codeblock-head`+`.codeblock-lang`+`data-lang`；无双重标题栏；monokai 产物存在 | L1 |
| `codeCopy` | 代码块 `data-code-copy` 挂点；bundle 含模块；E2E：复制+降级 | L1+L2 |
| `math` | 无 `$$` 页不加载 katex bundle（按需）；含 `$$` 检测点；vendor 产物存在 | L1+L2 |
| `mermaid` | `.highlight[data-lang=mermaid]` 检测点；vendor 产物存在 | L1+L2 |
| `comments` | `#comments`+`data-comments-provider`；giscus `data-term` 按 `i18nCommentShare` off/on 计算；custom 内联 `commentsHtml`；**不发起真实请求** | L1（L2 仅 DOM） |
| `socialLinks` | footer 输出 `[params.social]` 各键；图标缺失回退纯文本 | L1 |
| `i18n` | `lang-target` 三态；`shortLabel`；五语 key 无缺译 | L1 |
| `viewToggle` | `body.has-article` 判定；视图/分享互斥规则 | L1 |
| `share` | `SHARE_URLS` 端点串在 bundle；`data-share-toggle` 挂点；`.share-wrap` | L1 |
| `infiniteScroll` | `.infinite-pagination` 钩子+`data-current/total/page-urls/prev/next`；`/page/2/` 可达；JS 含阈值/冷窗 | L1 |
| `prevNext` | `.page-prevnext`（Prev/NextInSection 顺序）；`body.chrome-hidden`；`.page-totop` 窄屏媒体块；i18n key | L1 |
| `printFriendly` | print CSS 规则、`@media print` 存在 | L1 |
| `accessible` | skip-link、`aria-current` 处理、`prefers-reduced-motion` 分支 | L1 |
| `analytics` | 默认 off：产物无注入引用 | L1 |

### 4.4 模板契约全局断言（跨 Feature）

1. 零裸 `<table>`（56+ 含表页全部 `.table-scroll`）。
2. 面包屑折叠契约（`首页 › 内容合集… › 标题`）；首页/Section/分类/about 无 `xhs-breadcrumb`。
3. 代码块 `codeblock-head` 服务端直出、无 padding 残留。
4. 站内链接无 404、语言目录互认。

---

## 5. 测试目录与文档结构（对齐规范 10）

```
HugMedia/
├── package.json                       # 追加 test/test:matrix/test:browser 桥接
├── pagefind.yml                       # 既有（基线用）
├── hugo.toml                          # 既有（S0 默认值镜像）
├── tests/                             # ★ 测试代码与数据
│   ├── run_tests.py                   # 总入口（阶段编排/汇总/退出码）
│   ├── requirements-l2.txt            # L2 可选依赖（不自动安装）
│   ├── lib/
│   │   ├── __init__.py
│   │   ├── common.py                  # assert/PASS/FAIL/报告工具
│   │   ├── builder.py                 # hugo/pagefind 封装、overlay 合并、变体构建
│   │   ├── server.py                  # http.server 静态服务（L2/链接检查）
│   │   ├── htmlchecks.py              # html.parser DOM 断言
│   │   └── configmatrix.py            # S0–S3 overlay 生成与矩阵编排
│   ├── unit/                          # L0 · Vitest（JS 纯逻辑）
│   │   ├── term.test.js               # comments term 计算（i18nCommentShare 决策表）
│   │   ├── lang-target.test.js        # 三态链接生成
│   │   └── anchor-id.test.js          # 数字开头 id 清洗
│   ├── integration/                   # L1 · Python 产物断言
│   │   ├── t00_smoke_build.py         # L0 冒烟（构建/索引/指纹/挂点）
│   │   ├── t10_seo_meta.py            # lang/charset/canonical/og/json-ld/rss/sitemap
│   │   ├── t20_multilang.py           # 5 语/hreflang/i18n keys/lang-target/shortLabel
│   │   ├── t30_template_contract.py   # 表格/面包屑/代码块/分页钩子/comments/swup 容器/body 态
│   │   ├── t40_feature_matrix.py      # S0–S3 矩阵断言驱动
│   │   ├── t50_feature_specials.py    # §4.3 各 Feature 特殊断言
│   │   ├── t60_internal_links.py      # 站内链接健康（起 server）
│   │   └── t70_spa_assets.py          # spa bundle 有无对照备选
│   ├── e2e/                           # L2 · Playwright（可选）
│   │   ├── specs/
│   │   │   ├── spa_nav.spec.js
│   │   │   ├── infinite_scroll.spec.js
│   │   │   ├── comments_mount.spec.js # 禁真实评论请求
│   │   │   └── responsive.spec.js     # 375/768/1024/1440
│   │   ├── lighthouse.js              # 五维评分（可选）
│   │   └── axe.js                     # 无障碍扫描（可选）
│   ├── visual/                        # 视觉回归（按需）
│   │   └── screenshots/               # 每风格 home/article/list 基准图
│   ├── fixtures/
│   │   ├── content/                   # breadcrumb-deep、数字标题、$$、mermaid、超宽表
│   │   └── config/
│   │       ├── features-baseline.toml # S0
│   │       ├── features-all-off.toml  # S1
│   │       ├── features-single-on/    # S2 ×19
│   │       ├── features-single-off/   # S3 ×19（--matrix full）
│   │       └── styles-switch/         # xhs/zhihu/wechat/medium/quora
│   └── test-cases/                    # 人工用例与清单（Markdown，规范模板）
│       ├── feature-style-switch.md
│       └── release-regression.md
├── docs/development/testing/          # ★ 测试文档（对齐规范 10.1）
│   ├── test-plan.md                   # 本文档的稳定摘要 + 当轮范围
│   ├── regression-checklist.md        # 按改动范围的回归清单
│   └── release-report-v0.3.0.md       # 发布报告（模板见 §9）
└── tests/reports/                     # 输出（gitignore）
    ├── build-<variant>/               # 变体构建产物
    ├── report-<ts>.txt
    └── checklist-<ts>.txt             # L3 人工清单
```

> 与旧方案 `test/` 的区别：改为 `tests/` 对齐规范；新增 `unit/`、`visual/`、`test-cases/`、`docs/development/testing/`；断言用例归入 `integration/`。

---

## 6. 脚本清单（名称 / 作用 / 执行方式 / 顺序）

### 6.1 桥接与入口

| 命令 | 作用 |
|---|---|
| `npm test` | `python3 tests/run_tests.py`（默认 = 静态检查+构建+unit+integration 基线） |
| `npm run test:matrix` | `--matrix full`（S0–S3） |
| `npm run test:browser` | `--browser`（Playwright/Lighthouse/axe，缺依赖自动 SKIP） |
| `npm run test:unit` | `vitest run`（L0 JS 单测） |

### 6.2 执行顺序总图

```
run_tests.py
 ├─ ① prepare     工具探测（hugo/pagefind/python/vitest）· 清 reports · 校验 feature-keys 白名单
 ├─ ② unit        vitest run（可选阶段 --no-unit 跳过）
 ├─ ③ build       S0 基线构建 + pagefind；--matrix 追加 S1/S2[+S3] + 5 风格变体
 ├─ ④ integration 基线上：t00→t10→t20→t30→t50→t60→t70；矩阵由 t40 独立循环（fail 不中断）
 ├─ ⑤ [--browser] server → Playwright specs → [lighthouse][axe] → server 停
 ├─ ⑥ [--visual]  截图对比（--visual 需要基准图，按需）
 ├─ ⑦ report      合并 exit code → report-<ts>.txt + stdout；任一失败返回非零
 └─ ⑧ [--checklist] 输出 L3 人工核对清单（含探索性测试项）
```

### 6.3 各脚本明细

| # | 脚本 | 作用 | 执行方式 |
|---|---|---|---|
| ① | `lib/builder.py` 等 | 构建/断言公共库 | 由入口导入 |
| ② | `unit/*.test.js` | JS 纯逻辑单测（term/lang-target/anchor-id） | `npm run test:unit` |
| ③ | `integration/t00–t70` | §4.4/§5 集成断言 | 由入口 L1 阶段调用 |
| ④ | `integration/t40_feature_matrix.py` | S0–S3 矩阵构建与断言 | `--matrix` 时调用 |
| ⑤ | `e2e/*.spec.js` | SPA/滚动/评论/断点 | `npm run test:browser` |
| ⑥ | `e2e/lighthouse.js`/`axe.js` | 性能/无障碍 | `--browser --lighthouse/--axe` |

---

## 7. 优先级与执行范围（对齐规范 8）

| 级别 | 范围 | 频率 |
|---|---|---|
| **P0 门禁** | 构建、首页/文章可达、核心配置、导航链接、新功能 AC、矩阵 S0/S1/S2 | 每次 `npm test` |
| **P1 发布前** | 分页边界、多语言、风格隔离、移动端、资源加载、矩阵 S3 | 发布前 `npm run test:matrix` |
| **P2 一般** | 动画、边缘交互、特殊窗口、性能优化 | 按需 |

房间：无法确定影响范围时**扩大回归**而非默认无影响（规范 8.2）。

---

## 8. 回归策略（按改动范围选择，对齐规范 8.2）

| 改动范围 | 建议回归 |
|---|---|
| 单个局部组件 | 该组件及直接使用页面 |
| 公共 CSS | 所有页面与全部风格 + `visual` 截图 |
| 某风格 CSS | 该风格 首页/文章/列表/移动端 |
| 公共 JavaScript | `npm run test:unit` + 相关 `integration` + SPA E2E |
| 配置解析 | 使用该配置的所有模块（走 S1/S2 矩阵） |
| 分页逻辑 | 0/1/n±1/两页整 + 首页/列表/分类/标签 |
| 多语言逻辑 | 五语首页/文章/切换链接（t20） |
| 公共模板 | 所有使用页面的模板契约（t30） |
| 构建/部署配置 | 全量基线 + 矩阵 |

---

## 9. 缺陷管理（对齐规范 6）

- **严重程度**：S0 Blocker（无法构建）/ S1 Critical（所有文章页不可访问）/ S2 Major（某风格分页错）/ S3 Minor / S4 Trivial。
- **优先级**：P0 阻止合并发布 → P3 待办。
- **模板**：BUG-XXX-001（版本/关联功能/severity/priority/环境/重现步骤/预期/实际/附件/修复记录/验证）。
- **生命周期**：`Open → Assigned → In Progress → Fixed → Retest → (Reopened|Closed)`。
- 发现失败时，自动化报告直接产出：脚本名:断言名 + 期望/实际 + 建议等级，人工据此补 Bug 报告。

---

## 10. 发布流程（对齐规范 12）

### 10.1 发布前检查

- [ ] 版本范围与变更明确
- [ ] Hugo 构建成功
- [ ] P0 全部通过
- [ ] 本轮 AC 全部检查
- [ ] 相关回归已执行（§8）
- [ ] P0/P1 缺陷已关闭或有时效性例外说明
- [ ] 桌面/移动端检查完成
- [ ] 版本号、变更记录、`docs/development/testing/release-report-<ver>.md` 已更新

### 10.2 发布结论三态

**通过** — **有条件通过**（记录风险/影响/后续计划）— **不通过**（存在阻止发布问题）。

### 10.3 发布报告模板

```markdown
---
title: "HugoMedia vX.Y.Z 测试报告"
date: YYYY-MM-DD
---
# 版本信息（版本/Commit/分支/测试日期/环境）
# 本次变更
# 测试范围（模块/类型/未覆盖原因）
# 测试结果表（模块|用例数|通过|失败|阻塞|备注）
# 未解决缺陷（Bug ID|severity|priority|处理结论）
# 发布结论：通过 / 有条件通过 / 不通过
# 风险与后续
```

---

## 11. CI 接入（对齐规范 11.3）

GitHub Actions `matrix: [ubuntu-latest, windows-latest, macos-latest]` × `hugo@0.168`：

```
Hugo 构建 → vitest → npm test（P0 门禁，必跑）
→ nightly: npm run test:matrix → 生成并归档 report
→ optional: npm run test:browser（需 playwright 安装缓存）
```

CI 失败须区分「代码缺陷 / 测试不稳定 / 环境问题」并留记录（规范 11.3）。

---

## 12. AI 辅助开发汇报格式（对齐规范 14）

AI 完成功能后按规范 14 开发完成报告汇报：

```markdown
## 开发完成报告
### 1. 功能摘要
### 2. 修改范围（文件/模块）
### 3. 验收标准 [x]/- AC-XXX-001 …
### 4. 测试执行（测试|命令|Pass/Fail/Not Run）
### 5. 回归测试（检查哪些既有功能）
### 6. 已知问题（无则明说）
### 7. 结论：通过 / 有条件通过 / 不通过
```

---

## 13. 实施顺序（定义达成后续步骤）

1. **P0 骨架**：`tests/run_tests.py` + `lib/` + npm 桥接 + `.gitignore` 加入 `tests/reports/`；`unit/` 三个 Vitest 用例先行（最快见效）。
2. **集成断言**：t00/t10/t20/t30/t50/t60/t70 基线 → `npm test` 成为门禁。
3. **矩阵**：`fixtures/config/` overlay + `t40` → `npm run test:matrix`（S0/S1/S2 先，S3 后补）。
4. **L2/L3**：`e2e/` 骨架 + SKIP 守卫；`visual/` 基准图约定；`docs/development/testing/` 文档模板落盘。
5. **CI**：GH Actions workflow + 首份 `release-report` 模板。
6. 每一步交付即跑对应命令自测；新坑点补断言（编号留插入位）。

> **DoD 自查**（规范 13）：构建成功 / P0 通过 / AC 检查 / 异常边界已查 / 回归已跑 / 移动端已查 / 高优缺陷有结论 / 测试记录已归档。
>
> 本设计不替代人工验收：**自动化通过 ≠ 无 Bug**，其价值在于降低回归风险、验证需求、建立发布信心（通用方法文档 §九）。