# Tasks

## 1. i18n 新增四个日期标签键

- [x] 1.1 在 `HugoMedia/i18n/zh-hans.toml` 的通用 UI 段新增 `[articleCreated] = "写作"`、`[articleCompleted] = "完成"`、`[articlePublished] = "发布"`、`[articleUpdated] = "更新"`，并用 `grep -n "articleCreated\|articleCompleted\|articlePublished\|articleUpdated" HugoMedia/i18n/zh-hans.toml` 确认四键齐全
- [x] 1.2 在 `HugoMedia/i18n/en.toml` 新增对应四键（Written / Completed / Published / Updated），并用 grep 确认
- [x] 1.3 在 `HugoMedia/i18n/lzh.toml` 新增四键（撰 / 成 / 刊 / 更），并用 grep 确认
- [x] 1.4 在 `HugoMedia/i18n/ja.toml` 新增四键（執筆 / 完成 / 公開 / 更新），并用 grep 确认
- [x] 1.5 在 `HugoMedia/i18n/ko.toml` 新增四键（작성 / 완성 / 게시 / 수정），并用 grep 确认
- [x] 1.6 在 `HugoMedia/i18n/vi.toml` 新增四键（Viết / Hoàn thành / Đăng / Cập nhật），并用 grep 确认

## 2. 新增日期显示 partial

- [x] 2.1 新建 `HugoMedia/layouts/_partials/content/postmeta-dates.html`：按 created/date/published/lastmod 顺序用 `with .Params.<key>` 收集非空日期为 `dict{label, t, unix}`，其中 `date` 取 `.Date`、`lastmod` 取 `.Lastmod`、`created`/`published` 用 `time.AsTime`，标签取 `i18n "<key>" | default "<中文>"`；按 `unix` 升序排序，`n ≤ 2` 全显、`n ≥ 3` 取首尾，输出 ` · 标签 日期`（日期用 `time.Format ":date_long"`）串，无日期返回空串；随后运行 `hugo --source HugoMedia/exampleSite` 确认无模板错误
- [x] 2.2 在 partial 顶部补中文注释说明入参与返回（沿用 `pin-value.html` 的注释风格），确认注释不含敏感信息
- [x] 2.3 处理 `lastmod` 自动回退：在 `exampleSite/hugo.toml` 新增 `[frontmatter] lastmod = ['lastmod']`，在主题 `hugo.toml` 以注释说明使用方需在站点级声明该段，并在 partial 顶部注释同步说明；运行 `hugo --source HugoMedia/exampleSite` 确认未声明 `lastmod` 的文章不显示「更新」日期

## 3. 接入文章页 postmeta

- [x] 3.1 修改 `HugoMedia/layouts/_partials/page/page-xhs.html`：将 `{{ $authorName }} · {{ .Date | time.Format ":date_long" }}` 替换为 `{{ $authorName }}{{ partial "content/postmeta-dates.html" . }}`，保留其后的阅读/字数统计；运行 `hugo --source HugoMedia/exampleSite` 确认构建成功且文章页 postmeta 结构为 `作者 · 日期 · 统计`
- [x] 3.2 在本地浏览一篇含 ≥3 个非空日期与一篇含 ≤2 个非空日期的文章，核对分别显示「最早 · 最晚」与「全部非空日期」，格式为 `作者 · 写作 2026-10-25 · 更新 2026-12-30` 一类

## 4. 处理 pin / pin_all 的 -1 哨兵值

- [x] 4.1 修改 `HugoMedia/layouts/_partials/content/pin-value.html`：将 `pin` 判定改为 `and (isset .Params "pin") (ne .Params.pin -1)`，将 `range .AllTranslations` 内 `pin_all` 判定改为 `and (isset .Params "pin_all") (ne .Params.pin_all -1)`，其余逻辑与返回结构不变；运行 `hugo --source HugoMedia/exampleSite` 确认构建成功
- [x] 4.2 核对 `list-pages.html` 未改动、仍消费 `pin-value.html` 返回值，确认 `pin: -1` / `pin_all: -1` 的文章不再进入置顶组、不显示徽标

## 5. archetype front matter 转 YAML

- [x] 5.1 修改 `HugoMedia/archetypes/default.md`：将 `+++` 分隔的 TOML 改为 `---` 分隔的 YAML，字段保持 title / created / date / published / lastmod / pin（-1）/ pin_all（-1）/ draft / lead / desc 不变（值写法改为 `key: value`）；在 exampleSite 运行 `hugo new content/zh-hans/_test-dates.md` 并检查生成文件为 YAML、四日期与 pin/pin_all 齐全，随后删除该测试文件
- [x] 5.2 修改 `HugoMedia/exampleSite/archetypes/default.md`：同步转 YAML 并补齐 created / date / published / lastmod / pin / pin_all 字段；运行 `hugo new` 验证同上并删除测试文件

## 6. 集成验证

- [x] 6.1 运行 `openspec validate "m00-07-article-dates-pin-frontmatter" --strict` 确认规划产物通过严格校验
- [x] 6.2 运行 `hugo --source HugoMedia/exampleSite --minify` 确认整站构建成功、无模板/解析错误

## Workflow follow-up

- 归档本变更（archive）后，将四个日期标签键与 `-1` 哨兵行为同步进对应的主 spec（`article-dates`、`article-pinning`）。
- 按 `.project-flow/08-sessions` 规则补录本次会话归档记录。