# Tasks

## 1. 主题配置文件收敛

- [x] 1.1 移除 `HugoMedia/pagefind.yml` 中的 `site: exampleSite/public` 键，仅保留 `exclude_selectors` 与说明注释；核实该文件不再出现 `site` 键
- [x] 1.2 更新 `HugoMedia/package.json` 的 `build` 脚本：在 exampleSite 目录内显式传 `--site public` 调用 pagefind，保持与当前行为等价；核实 `npm run build` 顺序为 Hugo 构建 → pagefind 索引生成

## 2. 文档更新

- [x] 2.1 更新 `HugoMedia/README.md` 站内搜索小节：第三方站点在自身项目根执行 `npx pagefind --site <输出目录>`，无需复制/修改主题 pagefind.yml；核实旧指引「把主题根 pagefind.yml 复制到你的站点根」不再出现

## 3. 验证

- [x] 3.1 在 `HugoMedia` 下运行 `npm run build`，核实 `exampleSite/public/pagefind/` 索引资产生成，各语言文章可被前端检索
- [x] 3.2 模拟第三方用法：在 `HugoMedia/exampleSite`（工作目录无 pagefind.yml）执行 `npx pagefind --site public`，核实索引正常生成；再以缺省 `--site` 运行，核实得到「缺少站点目录」明确报错

## Workflow follow-up

- 记录技术决策至 `.project-flow/05-decisions/ADR/0003-pagefind-cli-config.md`
- 按类型记录开发过程至 `.project-flow/04-development/fix/`，并更新 `changelog.md`、`current-state.md`
- 归档 change（`openspec archive m00-02-pagefind-cli-config`）；更新 `01-planning/milestones.md` 与 `01-planning/roadmap.md`；在 `04-development/` 建立指向归档目录的同名软链接
- 归档会话至 `.project-flow/08-sessions/26-1218/`（含上一轮「PageFind 配置方式咨询」与本轮实施），更新 `ss-index.md`