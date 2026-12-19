# Spec Delta

## Purpose

搜索索引生成所需的站点输出目录不再硬编码于主题的 pagefind.yml，而是通过调用 Pagefind 时的 CLI 参数注入；主题内置 pagefind.yml 只保留主题级默认（索引忽略选择器），任何第三方站点无需修改主题文件即可适配自己的输出目录。

## MODIFIED Requirements

### Requirement: 搜索索引生成

主题必须为站点产物生成 Pagefind 全文搜索索引；站点输出目录必须经由 Pagefind CLI 参数（`--site`）注入，主题内置 `pagefind.yml` 不得包含站点输出路径，仅保留主题级默认配置（如 `exclude_selectors`）。

#### Scenario: 构建后生成索引

- **WHEN** 执行主题构建（Hugo 构建完成后，在站点输出目录调用 `npx pagefind --site <输出目录>`）
- **THEN** 指定输出目录生成可被搜索前端使用的 Pagefind 索引资产

#### Scenario: 第三方站点不修改主题配置文件

- **WHEN** 第三方站点在自己的项目根调用 `npx pagefind --site <自己的输出目录>`
- **THEN** 索引在其输出目录生成，且主题 `pagefind.yml` 未被任何站点修改（主题更新不会产生站点侧配置冲突）

#### Scenario: 缺少站点目录时报错提示

- **WHEN** 调用 Pagefind 时未提供 `--site`、`PAGEFIND_SITE` 或配置文件中的 `site` 键
- **THEN** Pagefind 明确报错提示缺少站点目录，不静默生成错误索引