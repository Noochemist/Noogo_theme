为什么Giscus参数名称和官网给出的不一致也可以生效？官网给出的参数是data-category="Announcements"，项目HTML中写法是data-comments-giscus-category="Announcements"


这两套参数名并不冲突，它们分属**两个不同的层**，中间有一个「翻译」环节。

## 数据链路

**1. 挂载点上的 `data-comments-giscus-category` 是主题自有的「配置总线」**

[comments.html](file:///Users/schore/zscodes/drhugo_theme/HugMedia/layouts/_partials/features/comments.html#L14-L18) 只往页面上输出一个 `<div id="comments">`，把 Hugo 配置（`params.comments`）以 `data-comments-*` 形式写在挂载点元素上：

```html
<div id="comments"
  data-comments-provider="giscus"
  data-comments-giscus-repo="..."
  data-comments-giscus-category="Announcements"
  data-comments-giscus-categoryid="...">…
```

注意：这是主题自己定义的命名空间，giscus 官方脚本根本不认识它。

**2. 运行时由 JS 翻译成官网标准的 `data-category`**

[comments.js 的 mountGiscus()](file:///Users/schore/zscodes/drhugo_theme/HugMedia/assets/js/features/comments.js#L61-L88) 读取挂载点上的配置，**动态创建 giscus 的 `<script>` 标签**，并把官方属性填进去：

```js
const s = document.createElement('script');
s.src = 'https://giscus.app/client.js';
s.setAttribute('data-repo', repo);
s.setAttribute('data-category', el.dataset.commentsGiscusCategory || 'General');   // ← 这里
s.setAttribute('data-category-id', el.dataset.commentsGiscusCategoryid || '');
…
el.appendChild(s);
```

`dataset.commentsGiscusCategory` 对应属性名 `data-comments-giscus-category`（HTML 属性名转 camelCase 是 JS 的 DOM 规范行为）。

## 结论

- giscus 官方读取的是**注入后的 `<script>` 标签上的 `data-category`**——此处与官网完全一致，所以能生效；
- 你看到的 `data-comments-giscus-category="Announcements"` 写在 **`<div>` 挂载点**上，只是主题用来向 JS 传参的中间层，从头到尾没直接暴露给 giscus。

## 为什么要绕这一圈？

这是刻意设计，注释里写明了原因（编码规范 §7.9）：主题是 SPA（swup 换页），换页时容器用 `innerHTML` 替换，**通过 innerHTML 注入的 `<script>` 不会执行**。所以 HTML 模板里不能直接放 giscus 脚本，只能输出带配置的挂载点，由常驻的 `comments.js` 在运行时 `appendChild` 注入脚本（runtime append 的 script 会正常执行），并在每次 `theme:content-replaced` 后把评论重挂到新容器。

一句话：**`data-category` 是 giscus 读的参数，`data-comments-giscus-category` 是主题自己存配置用的参数，两者由 JS 在运行时桥接。** 配置值（`Announcements`）一路从 `hugo.toml` → 挂载点 → 注入脚本，最终原封不动地落到了官方属性上。