# article-pinning Specification

## Purpose

定义文章置顶能力：通过 Front Matter 的数字变量 `pin` 控制文章在列表页的排序优先级，通过 `pin_all` 将置顶作用扩展到所有语言的关联文章，并在文章卡片右上角展示 pinned 徽标。

## Requirements

### Requirement: pin front matter 变量

文章可通过 Front Matter 声明数字变量 `pin`，值越小优先级越高；声明 `pin` 的文章在列表页 MUST 整体排在未声明 `pin` 的文章之前；`pin` 值为 `-1` 时等同未声明（不置顶）。

#### Scenario: 声明 pin 的文章置顶

- **WHEN** 站点同时存在声明了 `pin` 的文章与未声明 `pin` 的文章
- **THEN** 所有声明 `pin` 的文章排在所有未声明 `pin` 的文章之前

#### Scenario: pin 值越小越靠前

- **WHEN** 多篇文章声明了不同数值的 `pin`（如 3、1、2）
- **THEN** 这些文章按 `pin` 数值升序排列（1 在前，其次 2，其次 3）

#### Scenario: 未声明 pin 的文章保持默认排序

- **WHEN** 多篇文章均未声明 `pin`
- **THEN** 它们之间维持 Hugo 默认的日期降序排列，顺序不受影响

#### Scenario: pin 值为 -1 等同未声明

- **WHEN** 文章声明 `pin: -1`，且其他文章未声明 `pin`
- **THEN** 该文章不被置顶，与未声明 `pin` 的文章一同维持默认排序，且不展示置顶徽标

### Requirement: pin_all 跨语言置顶变量

文章可通过 Front Matter 声明数字变量 `pin_all`，值越小优先级越高（语义同 `pin`）；声明 `pin_all` 的文章，其所有语言的关联文章（含本语言）MUST 一并置顶。有效置顶值取本页 `pin` 与本页及各语言关联文章 `pin_all` 中的最小值；置顶徽标复用 i18n 键 `pinned`；`pin_all` 值为 `-1` 时等同未声明（不置顶）。

#### Scenario: pin_all 关联文章一并置顶

- **WHEN** 某语言的一篇文章声明了 `pin_all`，且该文章在其他语言存在关联翻译
- **THEN** 该文章及其所有语言的关联文章在各自语言的列表页均整体排在未置顶文章之前

#### Scenario: pin_all 值越小越靠前

- **WHEN** 多篇声明 `pin_all` 的文章（或其关联翻译）声明了不同数值
- **THEN** 这些文章按有效置顶值升序排列（值最小者最前）

#### Scenario: pin 与 pin_all 并存取较小值

- **WHEN** 同一篇文章（或其关联翻译）同时声明了 `pin` 与 `pin_all`
- **THEN** 有效置顶值取其中最小值，文章按该最小值排序

#### Scenario: pin 与 pin_all 共同排序不分层

- **WHEN** 同一语言列表页中，部分文章声明了 `pin`（如 2、5），另有文章通过关联翻译声明了 `pin_all`（如 3）
- **THEN** 这些置顶文章不区分「pin 组」与「pin_all 组」的先后，统一按有效置顶值升序混合排列（2、3、5），而非 pin_all 文章整体排在 pin 文章之前

#### Scenario: pin_all 值为 -1 等同未声明

- **WHEN** 某文章声明 `pin_all: -1`，且其本页 `pin` 及各语言关联文章均未声明有效置顶值
- **THEN** 该文章及其关联文章不被置顶，维持默认排序，且不展示置顶徽标

### Requirement: 列表页置顶排序

home、section、taxonomy、term 四类列表页在分页前必须按有效置顶值（`pin` / `pin_all`）升序对页集排序，置顶文章整体前移并出现在第一页。

#### Scenario: 四类列表页统一排序

- **WHEN** 渲染 home、section、taxonomy、term 任意列表页
- **THEN** 页集在分页前按有效置顶值（`pin` / `pin_all`）升序排序，置顶文章整体排在未置顶文章之前

#### Scenario: 置顶文章出现在第一页

- **WHEN** 置顶文章与大量普通文章共存且列表分页
- **THEN** 置顶文章全部位于第一页的前部

### Requirement: 卡片 pinned 徽标

声明了 `pin` 或 `pin_all`（含经关联翻译被置顶）的文章，其文章卡片与列表项右上角必须展示 pinned 徽标，使用开源 SVG 图标（不显示文字），且对屏幕阅读器可读。

#### Scenario: 置顶文章展示徽标

- **WHEN** 文章声明了 `pin` 或 `pin_all`（含经关联翻译置顶），且以卡片或列表项形式展示
- **THEN** 该卡片右上角展示 pinned 徽标（仅图标）

#### Scenario: 未置顶文章不展示徽标

- **WHEN** 文章未声明 `pin`，且未被自身或关联翻译的 `pin_all` 置顶
- **THEN** 该卡片不展示 pinned 徽标

#### Scenario: 徽标无障碍可读

- **WHEN** 屏幕阅读器访问置顶文章的卡片
- **THEN** pinned 徽标提供可读文本（aria-label / title），且该文本通过 i18n 键 `pinned` 提供而非硬编码