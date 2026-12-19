# ADR-0003: PageFind 站点目录命令行注入

- **状态**：已接受
- **日期**：2026-12-18

## 背景

主题内置 `HugoMedia/pagefind.yml` 同时承载两类职责：主题级默认（`exclude_selectors` 兜底忽略）与站点级配置（`site` 站点输出路径）。第三方站点将主题作为 submodule 引入时被迫改写该文件；主题更新会覆盖其改动，造成站点侧搜索配置失效。

经实测验证 Pagefind v1.6（Extended）配置注入方式与优先级：CLI 参数（`--site` 等）优先级高于配置文件；配置文件仅从工作目录发现，不能跨目录合并；v1.6 起 `site` 为必填项，未提供 `--site`、`PAGEFIND_SITE` 或配置文件 `site` 键时直接报错 `Required argument site not supplied`，不会静默生成错误索引。

## 决策

- 主题内置 `pagefind.yml` 移除 `site` 键，仅保留主题级默认（`exclude_selectors` + 说明注释），成为第三方站点的只读默认值。
- 站点输出目录一律经 Pagefind CLI 参数 `--site` 注入：主题构建脚本（`npm run build` / `npm run search`）在 exampleSite 目录内显式传 `--site public`；第三方站点在自身项目根执行 `npx pagefind --site <输出目录>`。
- README 接入指引由「复制主题 pagefind.yml 到站点根并改 `site:`」更新为「命令传参注入，无需修改主题文件」。

## 理由

CLI 参数优先级最高、命令即文档：站点输出目录在构建命令中一目了然；配置文件回归纯主题级默认，主题更新对齐后不再覆盖任何站点侧配置；无需引入脚本、环境变量或新依赖。

## 备选方案

| 方案 | 优点 | 缺点 |
|---|---|---|
| 配置文件保留 `site` 并嘱用户改值 | 改动最小 | submodule 更新覆盖站点侧改动，正是原痛点 |
| `PAGEFIND_SITE` 环境变量注入 | 不污染主题文件 | 每个构建环境需预先设置环境变量，可发现性差 |
| 自定义脚本/工具包装 | 可做更多自动化 | 增加依赖与维护面，偏离命令行最小化诉求 |

## 后果

- 第三方站点需在自己的构建命令中使用 `--site <输出目录>`；发布目录非默认 `public` 时指向实际目录即可。
- 主题级 `exclude_selectors` 不再随配置文件自动携带给第三方站点；索引边界仍由模板的 `data-pagefind-body` / `data-pagefind-ignore` 把关，第三方额外忽略可用 `--exclude-selectors` 或站点自身配置（README 已说明）。
- 主题 devDependency 锁定 `^1.6.0`，文档按 v1.6 必填语义编写，不受旧版（<1.6 默认取 `public`）行为影响。