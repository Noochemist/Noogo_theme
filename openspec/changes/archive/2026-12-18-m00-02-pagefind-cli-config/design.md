# Design

## Context

现状：`HugoMedia/pagefind.yml` 同时承担两类职责——主题级配置（`exclude_selectors` 兜底忽略，属主题内部行为）与站点级配置（`site` 站点输出目录，属站点专属路径）。主题构建脚本 `cd exampleSite && hugo --minify && cd .. && npx pagefind` 依赖该文件的 `site` 定位索引目录。第三方以 submodule 引入主题时被迫改写该文件，主题更新会覆盖其改动（动机见 proposal.md - Why）。

已实测验证 Pagefind v1.6（Extended）的配置注入方式与优先级：
- CLI 参数（`--site`、`--exclude-selectors` 等）优先级高于配置文件；
- 配置文件仅从工作目录发现（`pagefind.yml` / `pagefind.toml`），不能跨目录合并；
- v1.6 起 `site` 为必填项：未提供 `--site`、`PAGEFIND_SITE` 或配置文件中的 `site` 键时会直接报错 `Required argument site not supplied`，不会静默错索引。

## Goals / Non-Goals

**Goals:**
- 主题 pagefind.yml 不再包含任何站点输出路径，成为纯主题级默认模板。
- 站点输出目录通过 Pagefind CLI `--site` 注入：主题自动构建与第三方手动构建均显式传参。
- 主题更新不再影响第三方站点的搜索配置；用户无需执行任何复制/改配置操作。

**Non-Goals:**
- 不引入新的依赖、脚本或命令包装（用户明确选择命令行方式）。
- 不改变索引边界标记机制（`data-pagefind-body` / `data-pagefind-ignore`）与其余 `exclude_selectors` 语义。

## Decisions

### D1：pagefind.yml 移除 `site` 键

删除 `HugoMedia/pagefind.yml` 中的 `site: exampleSite/public`，仅保留 `exclude_selectors` 与说明注释。

- **理由**：把站点级配置与主题级默认分离；v1.6 的必填检查强制调用方显式提供站点目录，消除「配置文件里藏着站点路径」的隐性耦合。
- **替代方案**：
  - `PAGEFIND_SITE` 环境变量注入——可用且不污染主题文件，但要求每个构建环境预先设置环境变量，可发现性差，不作为首选；
  - 配置文件保留 `site` 并嘱用户改值——正是当前痛点（submodule 更新覆盖），排除。

### D2：构建命令以 `--site` 显式传参

主题 `package.json` 的 `build` 脚本改为在 exampleSite 目录内运行 `npx pagefind --site public`（等价于当前从主题根传 `--site exampleSite/public`）。

- **理由**：CLI 参数优先级高于配置文件，即使配置文件存在也不冲突；命令即文档，站点目录在构建命令中一目了然。
- **注意**：第三方站点需在自己的构建命令中使用 `npx pagefind --site <输出目录>`；发布目录不是默认 `public` 时，把 `--site` 指向实际发布目录即可，无需任何配置文件。

### D3：README 更新第三方接入说明

「站内搜索」小节由「复制主题根 pagefind.yml 到站点根并改 `site:`」改为「站点根直接执行 `npx pagefind --site <输出目录>`」。

- **理由**：复制+改文件正是主题更新覆盖站点配置的根源；改为命令注入后主题文件成为只读默认值，站点配置归属站点自身构建命令。

## Risks / Trade-offs

- [第三方用户仍按旧习惯复制并修改主题配置] → README 明确新方式；主题更新后旧手法的改动被覆盖，符合新预期，不再构成故障。
- [主题级 exclude_selectors 不再随配置文件自动携带给第三方站点] → 正文索引边界仍由模板的 `data-pagefind-body` / `data-pagefind-ignore` 把关，exclude_selectors 仅是兜底；第三方如需额外忽略，可结合 `--exclude-selectors` 或在站点自己的配置中维护（README 说明）。
- [旧版 Pagefind（<1.6）曾默认取 `public`、行为略有差异] → 主题 devDependency 锁定 `^1.6.0`，文档按 v1.6 必填语义编写。

## Migration Plan

- 修改 pagefind.yml / package.json / README 后运行 `npm run build`，验证索引资产在 `exampleSite/public/pagefind/` 生成且内容正常；无数据迁移。

## Open Questions

无。