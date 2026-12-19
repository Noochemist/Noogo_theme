# 修复记录

## 问题

PageFind 站点输出目录硬编码在主题 `HugoMedia/pagefind.yml` 的 `site` 键；第三方站点以 submodule 引入主题时被迫改写该文件，主题更新覆盖其改动后站点搜索配置失效（事件记录：m00-02）。

- **日期**：2026-12-18
- **关联 change**：`m00-02-pagefind-cli-config`（PageFind 配置方式调整，涉及待处理场景与既有配置行为自查）

## 现象

第三方站点按旧指引把主题根 `pagefind.yml` 复制到站点根并修改 `site:` 后，主题以 submodule 更新会把该文件覆盖回 `site: exampleSite/public`，导致站点侧的搜索索引目录被重置为错误路径，搜索功能失效或指向错误目录。

## 根因

`pagefind.yml` 同时承载主题级默认（`exclude_selectors`）与站点级路径（`site`）；路径属于站点构建产物位置，属于站点自身构建上下文，却写死在主题配置文件中，形成「主题更新覆盖站点配置」的耦合。Pagefind v1.6 起站点目录为必填项（`Required argument site not supplied`），必须在 `--site`、`PAGEFIND_SITE` 或配置文件 `site` 键三者之一处提供，为解决该耦合提供了命令行注入通道（CLI 参数优先级最高）。

## 修复

- `HugoMedia/pagefind.yml`：移除 `site` 键，仅保留主题级默认 `exclude_selectors` 与说明注释。
- `HugoMedia/package.json`：`build` 与 `search` 脚本在 exampleSite 目录内显式调用 `npx pagefind --site public`。
- `HugoMedia/README.md`：站内搜索小节更新为「第三方站点在自身项目根执行 `npx pagefind --site <输出目录>`，无需复制或修改主题 pagefind.yml」。

## 验证

- `npm run build`：Pagefind v1.6.0 从 `exampleSite` 目录以 `Source: public` 生成索引，Indexed 5 languages / 109 pages / 24353 words，`exampleSite/public/pagefind/` 五个语种（zh-hans/en/ja/ko/vi）`*.pf_meta` 索引齐全。
- 模拟第三方用法（`exampleSite` 工作目录无 pagefind.yml）：`npx pagefind --site public` 正常生成索引；缺省 `--site` 运行得到明确报错 `Required argument site not supplied. Pagefind needs to know the root of your built static site.`，不静默生成错误索引。