# infinite-scroll Specification

## Purpose

定义列表类页面（home/section/taxonomy/term）的双向无限滚动行为：服务端分页 + 客户端渐进增强，支持下拽加载下一页、上拉回看上一页与页码直达，以 `.isConnected` 存活断言与并发锁保证 SPA 换页后实例不残留。

## Requirements

### Requirement: 服务端分页与钩子输出

列表页根级模板必须计算 `$pager := .Paginate` 并输出通用分页钩子（`.infinite-pagination`、`data-current/total/page-urls/prev/next/status-*`），风格层渲染色卡网格 `data-infinite-grid` 与分页控件。

#### Scenario: 列表页输出分页钩子

- GIVEN 一个包含多页内容的列表页
- WHEN 渲染页面
- THEN 输出 `.infinite-pagination` 及 `data-total`、`data-page-urls` 等钩子属性

#### Scenario: 分页控件与风格网格并存

- GIVEN 列表页具备分页钩子
- WHEN 风格层渲染卡片网格
- THEN 网格使用 `data-infinite-grid` 且分页控件放置于网格之后

### Requirement: 向下加载下一页与向上回看上一页

滚动到列表尾部继续下拽必须加载下一页（含空白区提示与触发放松判定），滚动回顶部哨兵区间必须预取上一页并补偿滚动偏移（阅读不跳变），末页提示「到底啦」。

#### Scenario: 下拽触发下一页加载

- GIVEN 列表页有后续分页
- WHEN 滚动到底部并满足触发阈值与松手条件
- THEN 追加下一页卡片且同一时刻仅一次请求在途

#### Scenario: 上滑回看上一页并补偿偏移

- GIVEN 当前不在第一页
- WHEN 顶部哨兵进入 IntersectionObserver 区间
- THEN 预取上一页卡片插入顶哨兵之后并按前首卡为锚点补偿滚动偏移

#### Scenario: 末页提示

- GIVEN 已加载最后一页
- WHEN 继续尝试下拽加载
- THEN 显示「到底啦」提示且不再发起请求

### Requirement: 实例生命周期与存活断言

无限滚动实例必须挂在全局（`window.infiniteScroll`），swup 换页发生后先销毁再按新页重新初始化；所有交互入口必须以 `.isConnected` 存活断言校验实例仍挂在当前文档后再操作，抑制换页后残留实例的重复请求。

#### Scenario: SPA 换页销毁重建

- GIVEN 列表页在 swup 容器内
- WHEN SPA 换页到另一列表页
- THEN 旧实例先被销毁、新页初始化新实例

#### Scenario: fetch 后二次存活断言

- GIVEN 无限滚动发起 fetch 加载分页
- WHEN fetch 完成后回写 DOM 前
- THEN 再次断言实例 `isConnected`，否则丢弃返回结果

### Requirement: 页码直达与地址栏同步

页码直达表单必须按 `data-page-urls` 映射跳转；同源链接交 swup 处理；以 `history.replaceState` 同步地址栏页码且不产生新历史项。

#### Scenario: 页码直达跳转

- GIVEN 列表页存在 `data-infinite-jump` 表单
- WHEN 用户输入页码提交
- THEN 跳转到对应分页 URL 或经 swup SPA 导航到达

#### Scenario: 地址栏页码同步

- GIVEN 用户切换至第 2 页
- WHEN 页面更新完成
- THEN 地址栏 URL 更新为 `/page/2/` 且后退历史不膨胀