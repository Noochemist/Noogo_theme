# mind-map Specification

## Purpose

定义 Markdown 嵌套列表思维导图（Markmap）的按需渲染行为：短代码输出思维导图容器，容器外轻量 loader 检测命中才动态注入本地打包的 markmap vendor 资源，经双路径渲染与明暗配色适配，兼顾 SPA 换页与加载体积。

## Requirements

### Requirement: 思维导图短代码容器

主题 SHALL 提供 `mindmap` 短代码，接受 Markdown 嵌套列表为输入，输出带 `.markmap` 类的容器，并将原始 Markdown 源保存在容器内（如 `<script type="text/template">`），供前端 loader 读取渲染。

#### Scenario: 调用短代码输出容器

- **WHEN** 文章内以 `{{< mindmap >}}` 包裹 Markdown 嵌套列表调用短代码
- **THEN** 输出一个 `.markmap` 容器，且容器内保存原始 Markdown 源文本

#### Scenario: 原始 Markdown 不被提前渲染

- **WHEN** 短代码处理内层 Markdown 嵌套列表
- **THEN** 容器内保留未渲染的 Markdown 源码而非转成 HTML，供 Markmap Transformer 解析

### Requirement: 导航栏按需 loader

主题 SHALL 提供 `features/mindmap.html` 轻量 loader（置于 `<head>`），以 `#main-content` 内存在 `.markmap` 容器为命中判据；未命中页面不得注入任何 markmap vendor 资源。

#### Scenario: 无思维导图页不注入资源

- **GIVEN** 页面正文不含 `.markmap` 容器
- **WHEN** 页面加载 loader
- **THEN** 不注入 `markmap-build.js` 等 vendor 资源，静态引用计数为 0

#### Scenario: 含思维导图页注入资源

- **GIVEN** 正文存在 `.markmap` 容器
- **WHEN** 页面加载 loader
- **THEN** 动态注入 `markmap-build.js` 并触发渲染

### Requirement: 双路径渲染与防重

loader 注入的 vendor 资源 SHALL 在脚本 `onload`（首载）与 `theme:content-replaced`（SPA 换页）两条路径触发渲染；`loaded` 标记防重复注入，`onerror` 复位允许重试。

#### Scenario: SPA 进入含思维导图页渲染

- **GIVEN** 从首页 SPA 进入含思维导图的文章页
- **WHEN** 容器替换完成触发 `theme:content-replaced`
- **THEN** 命中检测后动态注入并渲染思维导图

#### Scenario: 重复进入不重复注入

- **GIVEN** 同一 loader 已注入 markmap vendor 资源
- **WHEN** 再次触发加载
- **THEN** 因 `loaded` 标记存在而跳过重复注入

### Requirement: Markmap 渲染

loader SHALL 对每个 `.markmap` 容器读取其 Markdown 源，经 markmap Transformer 转换为树数据后由 `Markmap.create` 渲染为可交互 SVG；已渲染容器加标记防重复渲染。

#### Scenario: 生成可交互 SVG

- **GIVEN** 正文存在含 Markdown 源的 `.markmap` 容器
- **WHEN** loader 执行渲染
- **THEN** 每个容器内生成由 Markmap 渲染的可折叠、可缩放 SVG 思维导图

### Requirement: 明暗主题配色

思维导图 SHALL 随 `data-theme` 明暗切换使用对应配色（文字/连线/节点颜色），暗色主题下不残留浅色配色。

#### Scenario: 暗色主题配色适配

- **GIVEN** 站点处于暗色主题（`data-theme="dark"`）
- **WHEN** 渲染思维导图
- **THEN** 节点/文字/连线使用暗色可读配色，不出现浅色背景色块

### Requirement: 资源路径安全注入

loader 内联脚本中的资源路径 SHALL 以 `{{ $js | safeJS }}` 单引号字面量输出，不得经 `jsonify` 后包双引号，避免引号转义生成 404 路径。

#### Scenario: 单引号字面量路径可解析

- **GIVEN** loader 内以 `safeJS` 输出资源路径
- **WHEN** 页面加载执行 loader
- **THEN** 注入的 `<script>` src 解析为有效资源且加载成功

### Requirement: 思维导图全宽自适应

思维导图容器内的 SVG SHALL 占满正文内容区宽度，使 Markmap 自动适配（`fit()`）按全宽计算缩放，而非默认小窗口。

#### Scenario: 思维导图占满正文宽度

- **GIVEN** 正文存在 `.markmap` 容器
- **WHEN** loader 渲染思维导图
- **THEN** 内部 SVG 宽度等于正文内容区宽度，思维导图按全宽适配缩放

### Requirement: 逐图控制工具栏

每个思维导图容器 SHALL 在其窗口内左下角（紧贴底边）内置一个 5 按钮纯图标控制工具栏，分别执行全部收起、收起一级、复位、展开一级、展开全部；按钮不含文字、不依赖 i18n，且仅作用于其所在导图。

#### Scenario: 工具栏逐图内置且位于窗口内左下角

- **GIVEN** 正文含一个或多个 `.markmap` 容器
- **WHEN** loader 渲染思维导图
- **THEN** 每个容器内左下角各出现一个工具栏，紧贴容器底边，且各只控制其所在导图

#### Scenario: 全部收起

- **GIVEN** 思维导图已渲染且部分节点展开
- **WHEN** 点击「全部收起」按钮
- **THEN** 除根节点外所有可折叠节点折叠，仅根节点可见

#### Scenario: 收起一级

- **GIVEN** 思维导图存在多层展开的节点
- **WHEN** 点击「收起一级」按钮
- **THEN** 当前已展开的最深一层节点被折叠

#### Scenario: 复位

- **GIVEN** 用户已缩放或平移思维导图
- **WHEN** 点击「复位」按钮
- **THEN** 思维导图恢复 `fit()` 自动适配的默认视角

#### Scenario: 展开一级

- **GIVEN** 思维导图存在折叠的节点
- **WHEN** 点击「展开一级」按钮
- **THEN** 当前已折叠的最浅一层节点被展开

#### Scenario: 展开全部

- **GIVEN** 思维导图存在折叠的节点
- **WHEN** 点击「展开全部」按钮
- **THEN** 所有节点展开

#### Scenario: 无文字、无 i18n

- **GIVEN** 工具栏已渲染
- **WHEN** 用户查看按钮
- **THEN** 按钮仅含图标、不含任何文字，不产生 i18n 键