# 26-1226-挂载内容osReadFile路径与Substr截断

> 存放位置：`.project-flow/agent_lessons/`；每条经验一个独立文件，命名为 `YY-MMDD-疑难经验名称.md`；日期取「首次遇到」日期，并登记到 `ls-index.md`。

- **标签**：#hugo #module-mounts #os.ReadFile #File.Path #strings #template
- **首次遇到**：2026-12-26
- **最后验证**：2026-12-26
- **状态**：已验证

## 症状

1. Hugo 主题用 `os.ReadFile .File.Filename` 判定文章是否含 front matter 时，本地 `content` 文章过滤正常，但经 `[[module.mounts]]` 挂载进站点的文章（源文件在项目根之外）全部被误判为「有 front matter」，过滤失效。
2. 想「只读文件前 N 字符」时：Hugo 模板里 `strings.First` 不存在；`slicestr $raw 0 64` 在短字符串上直接报 `slice bounds out of range`。

## 触发条件 / 适用场景

- Hugo 模板内用 `os.ReadFile` 读内容源文件
- 站点经 `[[module.mounts]]` 挂载外部目录内容（源文件位于项目根之外）
- 模板内需要按字节/字符数截断字符串前缀判断

## 错误尝试

- 用 `os.ReadFile .File.Filename`：挂载文章 `.Filename` 是项目根外绝对路径，`os.ReadFile` 静默返回空字符串，触发「空即兜底为有」的保守逻辑。
- 用 `strings.First 64 $raw`：该函数不存在，报 `can't evaluate field First in type *strings.Namespace`。
- 用 `slicestr $raw 0 64`：字符串短于 64 时越界，报 `slice bounds out of range`。

## 根因

- `os.ReadFile` 只接受 Hugo 虚拟文件系统的相对路径（`.File.Path`，如 `posts/mounted.md`、多语言下含语言目录 `en/posts/foo.md`）；传入项目根之外的绝对路径 `.File.Filename` 时静默返回空。
- `strings` 命名空间没有 `First` 函数；`slicestr` 底层是 Go 切片，越界即 panic；而 `strings.Substr STRING START LENGTH` 对越界宽容（自动收敛到字符串末尾）。

## 解决方案

1. 读源文件统一用 `os.ReadFile .File.Path`（挂载相对路径），而非 `.File.Filename`；在 `{{- with .File }}` 作用域内即为 `os.ReadFile .Path`。
2. 只取前 N 字符用 `strings.Substr $raw 0 64`（参数顺序为 `STRING START LENGTH`），短字符串安全返回全串。
3. 读取失败（`.File` 缺失 / 文件不存在 / 返回空）时按业务需要兜底，如「保守视为有 front matter」避免误过滤。
4. 同文件跨列表多次判定用 `partialCached "xxx.html" . .File.Path`，以 `.File.Path` 为缓存键只读一次。

## 验证方法

- 最小 Hugo 站点：打印挂载文章的 `.File.Filename`（项目根外绝对路径）与 `.File.Path`（相对路径），分别 `os.ReadFile` 观察前者空、后者有值。
- 短字符串 `strings.Substr "abc" 0 64` 输出 `abc` 不报错；`slicestr "abc" 0 64` 复现越界报错。

## 复用建议

- 排查 Hugo 模板 `os.ReadFile` 读不到内容，先确认传入的是 `.File.Path`（虚拟文件系统相对路径）而非 `.File.Filename`（可能为项目根外绝对路径），尤其涉及模块挂载内容时。
- 模板内截断字符串优先 `strings.Substr`；不要用不存在的 `strings.First` 或会越界 panic 的 `slicestr`。

## 关联

- 关联会话：`08-sessions/26-1226/009-挂载文章requireFrontMatter过滤失效修复.md`