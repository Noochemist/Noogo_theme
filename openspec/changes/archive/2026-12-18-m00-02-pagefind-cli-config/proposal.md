# Proposal

## Why

主题根 `HugoMedia/pagefind.yml` 通过 `site: exampleSite/public` 硬编码了示例站点的构建输出目录。第三方站点以 git submodule 方式引入主题时必须修改该文件指向自己的输出目录；主题更新（`git submodule update`）会覆盖这些改动，导致每次升级都要重新配置，且容易被遗忘、出错。

## What Changes

- 从 `HugoMedia/pagefind.yml` 中移除 `site` 键：文件只保留主题级默认配置（`exclude_selectors` 兜底忽略与说明注释），不再包含任何站点输出路径。
- 站点输出目录改由构建命令在调用 Pagefind 时以 CLI 参数 `--site <目录>` 注入（Pagefind 的 CLI 参数优先级高于配置文件）；主题自身的示例构建脚本与 README 指引均改为显式传参，不使用额外脚本。
- 更新 README「站内搜索」第三方接入说明：站点根执行 `npx pagefind --site <构建输出目录>` 即可，无需复制或修改主题内的 pagefind.yml。

## Capabilities

### New Capabilities
无。

### Modified Capabilities
- `search`: 搜索索引生成的配置边界调整——「站点输出路径」从主题 pagefind.yml 中移除，改为经 Pagefind CLI 参数注入；主题内置 pagefind.yml 成为无需任何第三方站点修改的纯默认模板。

## Impact

- 配置 / 代码：
  - `HugoMedia/pagefind.yml`（移除 `site` 键，仅保留 `exclude_selectors`）
  - `HugoMedia/package.json`（`build` 脚本以 `--site` 显式传参）
  - `HugoMedia/README.md`（第三方站点搜索接入门说明更新）
- 依赖：无新增 / 变更（Pagefind v1.6+，`--site` 属既有 CLI 参数）。
- 兼容性：无破坏性变更；主题自身 `npm run build` 行为保持不变；v1.6 起 `site` 为必填，缺失时 CLI 直接报错提示（`Required argument site not supplied`），不会静默错索引。
- 全局：新增 ADR 技术决策记录；归档上一轮（配置方式咨询）与本轮（本 change）会话记录。