# plain 主题 · 配置备忘

自建的极简主题，位于 `themes/plain/`。没有 CSS 框架、没有 JS 依赖、没有构建步骤，
所有样式都内联在 `baseof.html` 的一个 `<style>` 里。

`config.toml` 里 `theme = "plain"`。想回原来的 diary 主题，改回 `theme = "diary"` 即可
（但站点结构和菜单是按 plain 调的，diary 下排版会不对）。

---

## 1. 文件结构与职责

```
themes/plain/
├── theme.toml
└── layouts/
    ├── index.html                    首页（只服务 /）
    └── _default/
        ├── baseof.html               所有页面的外框：<head>、全部 CSS、页头、页脚
        ├── list.html                 所有列表页：/tags/ /categories/ /tags/x/ /section/
        ├── single.html               普通文章
        ├── timeline.html             时间线页（按年份分组）
        ├── gallery.html              图片墙
        └── random.html               随机跳转

themes/plain/layouts/shortcodes/
└── img.html                          可控制尺寸的图片短代码
```

`baseof.html` 用 `{{ block "main" . }}` 给其它模板留位置；其它模板只写
`{{ define "main" }}…{{ end }}`，所以页头、页脚、样式天然全站一致。

### 页面 kind → 实际使用的模板

| 地址 | kind | 模板 |
|---|---|---|
| `/` | home | `index.html` |
| `/about/`、`/archives/`、`/timeline/`、`/gallery/`、`/random/` | page | `single.html`（或 front matter 指定的 layout） |
| `/tags/`、`/categories/` | taxonomy | `_default/list.html` |
| `/tags/xx/` | term | `_default/list.html` |
| `/某个section/` | section | `_default/list.html` |

---

## 2. 内容约定（每个特殊页面靠 front matter 定行为）

| 文件 | `url` | `layout` | `build` | 作用 |
|---|---|---|---|---|
| `content/_index.md` | — | — | — | 首页正文（渲染在列表上方） |
| `content/timeline.md` | `/timeline/` | `timeline` | `list: never` | 全部文章，按年份分组 |
| `content/archives.md` | `/archives/` | — | `list: never` | 手写的归档链接页（单行、空格分隔） |
| `content/gallery.md` | `/gallery/` | `gallery` | `list: never` | 全站图片墙 |
| `content/random.md` | `/random/` | `random` | `list: never` | 随机跳一篇 |

`[build] list = 'never'` 的含义：页面照常生成、能访问，但**不出现在任何页面集合里**
（首页最近 5 条、时间线、图片墙的 `site.RegularPages` 都看不到它）。

⚠️ 副作用：`list: never` 的页面**也不会被图片墙扫描到**——因为它不在 `site.RegularPages` 里。
普通文章不受影响。

---

## 3. config.toml 里被主题读取的项

| 键 | 当前值 | 用在哪 |
|---|---|---|
| `title` | yoyo_looming's blog | 页头大标题、`<title>` |
| `params.subtitle` | 我想你 | 页面右下角（贴着窗口最右边，不受阅读栏约束） |
| `copyright` | 2026 yoyo_looming | 页脚 `©` |
| `params.imageMaxHeight` | `60vh` | 正文图片的最大高度（宽度永远不超过阅读栏） |
| `[[menu.main]]` | 时间线 / 档案馆 / 标签 / 图片 / 关于 / surprise me | 页头菜单，按 `weight` 排序，整体右对齐 |
| `[taxonomies]` | 只有 `tag` | `category` 已停用，`/categories/` 不再生成 |

---

## 4. CSS 变量（改配色只需要动这四个）

`baseof.html` 的 `:root` 里：

| 变量 | 当前值 | 用途 |
|---|---|---|
| `--accent` | `#555555` | 引用块左侧竖条 |
| `--quote-bg` | `#f2f2f2` | 引用块底色 |
| `--radius` | `4px` | 引用块、缩略图圆角 |
| `--link` | `#4f7196` | **全站统一链接色**（偏灰的蓝，白底对比度约 5:1） |

链接默认不画下划线，`hover` / 键盘 `focus-visible` 时出现下划线。
正文和菜单里的外站网页链接自动在新标签页打开，站内链接和脚注仍在当前页跳转。
域名判断统一放在 `partials/is-external-link.html`，由 `_default/_markup/render-link.html` 和 `baseof.html` 调用。

---

## 5. 版式细节

- **阅读栏**：`body` 只管铺满窗口，宽度约束在内层 `.column { max-width: 40em; margin: 0 auto }`，整站单栏居中。
- **副标题**：`<p class="site-subtitle">` 是 `.page`（`min-height: 100vh/100dvh; position: relative`）的绝对定位子元素，
  `right/bottom` 贴窗口边缘：页面不足一屏 → 窗口右下角；内容超过一屏 → 页面（文档）右下角。
  字号 `.78em`、颜色 `#8a8a8a`、`pointer-events: auto` + `user-select: none`（能点、但点不出选框）。
- **菜单**：`nav { display: flex; justify-content: flex-end; gap: 0 1em }` —— 整体靠右，
  最后一项贴齐阅读栏右边缘；窄屏换行时每一行都右对齐。
- **正文**：`text-align: justify`（两端对齐）。
- **正文图片**：默认**居中**（`main img { display: block; margin: 0 auto }`），
  `width: auto; max-width: 100%; max-height: 60vh` ——
  大图缩到阅读栏宽度或 60vh 高度（取更严的那个），**小图保持原尺寸不放大、左右均分留白**。
- **图片小字**：markdown 图片统一走 `_default/_markup/render-image.html`，被包成
  `<figure><img><figcaption>`：小字优先取 `![说明](/x.jpg "标题")` 里的 **title**，
  没写 title 就用 **alt 说明**；alt 为空则不显示小字。样式 `figcaption { font-size: .9em; color: #666; text-align: center }`。
- **引用块**：浅灰底 + 3px 深灰左竖条 + 4px 圆角。
- **首页**：自我介绍（`.Content`）+「最近的帖子」小标题（Times 1.7em）+ 最近 5 条。
- **首页和时间线列表**共用 `.post-list.short-dates`。两处固定显示月日（如 `02月03日`），字号 `0.9em`，颜色 `#888`。列表相对小标题缩进 `2em`，列间距 `1.2em`。窄屏分别收为 `1em` 和 `0.8em`。首页悬停日期可查看完整年月日。

---

## 6. 图片设置

### 「图图」缩略图的裁切位置

在本地图片路径末尾加 `?crop=位置`，只影响「图图」里的正方形缩略图。正文仍显示完整原图，图注写法不变。

```markdown
![说明](/images/photo.jpg)
![说明](/images/photo.jpg?crop=left)
![说明](/images/photo.jpg?crop=top "图注")
```

横图用 `left`、`center`、`right` 选左、中、右。竖图用 `top`、`center`、`bottom` 选上、中、下。
省略参数或位置拼错时沿用原来的自动裁切。指定 `center` 则固定取正中间。

### 用 img 短代码控制单张图片的高度

```markdown
{{< img src="/images/x.jpg" alt="说明" >}}                    <!-- 走全局 60vh 默认值 -->
{{< img src="/images/x.jpg" alt="说明" maxHeight="40vh" >}}   <!-- 单独压到 40% 屏高 -->
{{< img src="/images/x.jpg" alt="说明" maxHeight="200" >}}    <!-- 纯数字 = px -->
{{< img src="/images/x.jpg" alt="说明" caption="图注" >}}      <!-- 带下方小字说明 -->
```

高度受限时宽度自动收缩，长宽比不变（`width:auto` + `max-height`）。

> 区别：`{{< img >}}` 短代码直接输出 figure（可控制 `maxHeight`、`caption` 自己写）；
> 普通 markdown 图片由 `render-image.html` 钩子包成 figure，小字自动取自 title / alt。
> 两者最终长得一样，都居中。

---

## 7. 三个 JS 小功能

| 位置 | 功能 | 实现 |
|---|---|---|
| `random.html` | 打开 `/random/` 随机跳到一篇文章 | 构建时把全部文章 URL 输出成 JS 数组，`location.replace` 随机取一个（不留历史记录） |
| `gallery.html` | 图片墙卡片随鼠标倾斜 | `pointermove` 算指针在格子内的相对位置 → `rotateX/rotateY`（最大 10°）+ `scale(1.04)`，`pointerleave` 归位 |
| `baseof.html` 末尾 | 点右下角副标题冒爱心（藏在 `<p class="site-subtitle">` 上，全站都有） | 见下 |
| `baseof.html` 的 `<style>` + 末尾脚本 | 脚注跳转的横线：点正文上标跳下去、点脚注末尾的 `↩` 跳回来，目标下方扫一道线 | 见下 |

### 副标题的爱心彩蛋

点一下「我想你」，就从**鼠标那个像素**上蹦出爱心（`❤️`，暂时只用这一种），走一条抛物线：
先快后慢升到顶点，再加速落下去，掉出画面底部时淡出，`animationend` 时 `remove()`。

连点数量递增，封顶 4 颗；同一批里每颗的出场时间、角度、顶点高度都不一样，不会同时冒出来：

| 变量 | 值 | 含义 |
|---|---|---|
| `COMBO_GAP` | `800` | 两次点击间隔超过它，连击清零（回到 1 颗） |
| `MAX_PER_CLICK` | `4` | 第 1/2/3/4 次点击 → 1/2/3/4 颗，之后恒为 4 颗 |
| `MAX_ALIVE` | `48` | 同屏最多几颗，防止狂点卡顿 |
| `STAGGER` | `90` | 同一批里相邻两颗的出场间隔基准（外加 0–70ms 随机抖动） |

CSS 变量由 JS 逐颗随机写入，都在 `.heart` 的 `heart-arc` 关键帧里用：

| 变量 | 范围 | 作用 |
|---|---|---|
| `--dx` | ±26–82px（受剩余视口空间限制） | 水平落点，决定飞出角度 |
| `--peak` | -58 – -146px | 顶点高度 |
| `--drop` | +34 – +84px | 落点比起跳点低多少（掉出窗口底部） |
| `--rot` | ±10–30deg | 飞行中的旋转 |
| `--dur` | 1150–1600ms | 整条抛物线的时长 |

关键帧 `heart-arc`：0% 用 `cubic-bezier(.15,.8,.4,1)` 减速上升，48% 到顶点后换成
`cubic-bezier(.6,0,.9,.4)` 加速下落，88% 开始淡出。字号 15–21px 随机。

起跳点就是 `e.clientX / e.clientY`，不做任何偏移（`.heart` 用 `translate(-50%,-50%)` 居中），
所以爱心是从鼠标尖上、而不是从文字框中心冒出来的。方向优先选空间大的一侧，
水平位移不超过剩余宽度，贴窗口右边缘也不会飞出视口。

副标题上 `pointer-events: auto` + `user-select: none` + `cursor: auto` + `mousedown` 里 `preventDefault()`：
能接住点击、鼠标样式保持默认箭头，而且连点、双击、三击都不会选中文字
（否则点击穿透到 body，会把 © 那行选出来）。
系统开了「减少动态效果」时，爱心只原地淡入淡出（`heart-fade`），不飞。

### 脚注跳转的横线

点正文上标 `[^1]` 跳到下面的脚注，点脚注末尾的 `↩` 跳回正文里角标所在的那一行（不是角标本身）；两边都会在目标下方扫一道 2px 的蓝色横线（颜色取 `--link`），节奏和时间线热力图格子的扫线一样。跳转时目标滚到屏幕中间（`scrollTo` 带 `behavior: 'smooth'`，系统开「减少动态效果」时用 `auto`），地址栏不变——点击时 `preventDefault()`，不走浏览器原生的 `#fn:…` 锚点。

| 文件 | 作用 |
|---|---|
| `baseof.html` 的 `<style>` | `.flash-line` + `.is-flash::after` + `@keyframes footnote-flash-line`；上标 `sup` 单独把 `bottom` 收到 `-.15em`，不然线会落进正文行里；返回时用 `.flash-at-line` 把线挪到 `top: var(--flash-top)` |
| `baseof.html` 末尾脚本 | 事件委托点 `a.footnote-ref` / `a.footnote-backref` → 向下时目标取脚注 `<li>`；返回时先找到上标，再用 `Range` 量出这一段里和上标同一行的文字底边，把 `--flash-top` 写进它所在的段落（`p` / `li` / `blockquote` 等），所以线画在那一行正文下面；摘掉旧 class、读一次 `offsetWidth`、再挂 `.is-flash`；点击时 `preventDefault()` 并自己滚到屏幕中间，地址栏不变；地址栏带 `#fn:1` / `#fnref:1` 直接打开也居中并触发 |

时间线热力图点格子同样适用：`themes/plain/layouts/_default/timeline.html` 的点击不再 `history.replaceState` 写 `#w…`，改成 `scrollIntoView({ block: 'center' })` 把那一周滚到屏幕中间；直接打开旧的 `#w…` 链接时仍会居中并闪线。

---

## 8. 图标

- `assets/icons/favicon.png` → `baseof.html` 里经 `resources.Get` 发布到 `/icons/favicon.png`，
  作为 `<link rel="icon">`。
- 其余 `assets/icons/hollow*.gif`、`hollow-knight.png` 是备用的，没被引用就**不会**进 `public/`。

> 三个目录的区别：`assets/` 要被模板引用才发布；`static/` 原样复制到站点根；`resources/` 是
> Hugo 自己的缓存目录，别往里放东西。

---

## 9. 已知的坑

1. **本地 dev server 有时不刷新**：新内容/删除的页面、`themes/` 里的模板改动，那个长跑的
   `hugo server` 经常收不到（表现为页面还是旧的、删掉的路由仍然 200）。
   办法：`touch config.toml`（改个 mtime）或直接重启 server。
2. **`--buildDrafts`**：本地预览能看到 `draft: true` 的文章，线上不会。本项目的 server 启动命令是
   `hugo server --buildDrafts --port 1313 --bind 127.0.0.1`。
3. **未来日期**：`date` 晚于当前时间的页面默认不参与构建（`buildFuture`），会凭空消失。
4. **`.preview/`** 是截图用的临时目录，已加入 `.gitignore`。

---

## 10. 常见改动速查

| 想改 | 改哪里 |
|---|---|
| 链接 / 引用条 / 圆角配色 | `baseof.html` 的 `:root` 四个变量 |
| 首页显示几条 | `index.html` 里的 `first 5` |
| 阅读栏宽度 | `baseof.html` 的 `.column { max-width: 40em }` |
| 文章页日期靠哪边 | `baseof.html` 的 `.post-date { text-align: right }`（改 `left` 回左边） |
| 日期显示的格式 | `config.toml` 的 `params.date_style`：`chinese`（全汉字，二〇二六年 十二月 十一日）/ `mixed`（二〇二六年 12月 11日）/ `numeric`（走 `params.date_format`，如 `2006.1.2`）；机器可读的 `datetime` 属性固定是 ISO，不受影响 |
| 列表里日期列的宽度 | `baseof.html` 里 `.date-style-chinese` 的 `--date-col`（固定宽，标题才对得齐）；`mixed` 因为月日补了前导 0、每行等宽，直接用 `max-content` 贴合内容 |
| 副标题字号 / 位置 | `baseof.html` 的 `.site-subtitle { font-size / right / bottom }` |
| 爱心数量 / 出场间隔 | `baseof.html` 末尾 `<script>` 里的 `MAX_PER_CLICK` / `STAGGER` |
| 爱心抛物线（高度、角度、时长） | `baseof.html` 的 `@keyframes heart-arc` 与 `spawn()` 里的 `--peak` / `--dx` / `--dur` |
| 正文图片高度上限 | `config.toml` 的 `params.imageMaxHeight` |
| 菜单项与顺序 | `config.toml` 的 `[[menu.main]]` 与 `weight` |
| 菜单靠左还是靠右 | `baseof.html` 的 `nav { justify-content: flex-end }`（靠左改成 `flex-start`） |
| 首页「阅读更多」文案 / 对齐 | `index.html` 里的 `&gt;&gt; 阅读更多` 与 `baseof.html` 的 `.more-link` |
| 图片墙每行几格 | `baseof.html` 的 `.gallery { grid-template-columns: repeat(auto-fill, minmax(8em, 1fr)) }` |
| 卡片倾斜幅度 | `gallery.html` 里 JS 的 `var MAX = 10` |
| 图片墙缩略图裁切位置 | Markdown 图片路径末尾的 `?crop=` 参数，见第 6 节 |
| 归档自检的文案 / 开关 | `partials/dev-archive-check.html` |
| 草稿箱页面 / 菜单项 | `content/drafts.md` + `_default/drafts.html` + `baseof.html` 的 `nav` 里那段 `dev-menu` |
| 404 页的那句话 | `themes/plain/layouts/404.html`（样式是 `baseof.html` 的 `.not-found`） |
| 点击复制的按钮 | `themes/plain/layouts/shortcodes/copy.html` + `baseof.html` 的 `.copy-btn` 与那段脚本 |

---

## 11. 本地预览的归档自检（悬浮通知）

`themes/plain/layouts/partials/dev-archive-check.html` 在 `baseof.html` 末尾被调用，**每个页面**都会渲染一次。
它检查 archives.md 有没有漏掉已发布的文章，漏了就弹一个左下角的悬浮通知：

| 条件 | 行为 |
|---|---|
| `hugo server`（`hugo.Environment == "development"`）且确实有漏归档 | 左下角虚线框通知，列出「标题 + 链接」和一键关闭 |
| 已全部归档 | 什么都不输出 |
| 生产构建（`hugo --minify`，production 环境） | 整块不输出，线上一个字都没有 |

实现方式：`site.GetPage "/archives"` 拿到档案馆页 → 取它的 `.RawContent`（原始 markdown）
→ 先用 `replaceRE "(?s)<!--.*?-->" ""` 把 `<!-- 注释掉的草稿链接 -->` 去掉
→ 再逐篇检查 `site.RegularPages` 里**非草稿**页面的 `RelPermalink` 有没有出现在这段文本里
（带不带结尾斜杠都算命中）。

交互与样式：

- 通知是 `position: fixed` 的左下角浮层（`z-index: 20`，压在心形之上、不挡住右下角的副标题），
  样式在 `baseof.html` 的 `.dev-check` / `.dev-check-close`。
- 关闭按钮点了会 `sessionStorage.setItem('archiveCheckDismissed', '1')`，
  这一轮预览（同一标签页）就不再打扰；刷新页面也不回来，关掉标签页重新开才恢复。
- 元素默认带 `hidden`，由内联脚本决定是否显示，所以点过关闭后不会闪一下。

配套细节：

- 草稿（`.Draft`）不参与检查 —— 所以 archives.md 里被注释掉的草稿链接不会报「漏归档」。
- `[build] list = 'never'` 的页面（archives / timeline / gallery / random）不在
  `site.RegularPages` 里，天然不会被要求归档。
- 某些页面你根本不想放进档案馆（比如工具页），在它的 front matter 里写 `noArchive = true` 即可跳过。
- 判定用的是「URL 字面出现」，所以链接写成 `/about`（少了结尾斜杠）也算命中；
  但如果你把链接写成别名或绝对外链，就会误报，按提示看一眼即可。
- `static/anim/*` 那些独立小页面是静态文件、不经过 Hugo 模板，所以它们上面不会出现通知。

---

## 12. 草稿箱（仅本地预览）

菜单最前面会多一个橙色的 `草稿 (N)` 入口，点进去是 `/drafts/`，按日期倒序列出所有草稿。
线上完全不存在，双层保险：

| 层 | 机制 |
|---|---|
| 菜单项 | `baseof.html` 的 `nav` 里判断 `hugo.Environment == "development"`，不满足就整段不渲染 |
| 页面本身 | `content/drafts.md` 里 `draft = true`，生产构建根本不会生成 `/drafts/` |

相关文件：

| 文件 | 作用 |
|---|---|
| `content/drafts.md` | 草稿箱这页：`draft = true` + `layout = 'drafts'` + `[build] list = 'never'` |
| `_default/drafts.html` | 列出 `where site.RegularPages ".Draft" true`，按 `.ByDate.Reverse` 排 |
| `baseof.html` 的 `nav` | 菜单最前面的 `草稿 (N)`，`N` 是实时统计的草稿篇数 |
| `baseof.html` 的 `.dev-menu` | 橙色 `#a4621c`，和普通菜单项区分（`:visited` 一起压住） |

注意：`list = 'never'` 保证草稿箱自己不会出现在首页「最近的帖子」、时间线、图片墙，
也不会被第 11 节的归档自检要求"归档"。

---

## 13. 404 页

`themes/plain/layouts/404.html`，正文只有一句话：

> 这篇文章正在施工，又或者，这里根本没有东西……

- 它继承了 `baseof.html`（页头、菜单、页脚、右下角副标题、爱心彩蛋全都在），
  所以在 404 页上点「我想你」照样会冒爱心。
- 那句话的样式是 `baseof.html` 里的 `.not-found`：`min-height: 45vh` + flex 居中 + 灰色。
  45vh 是量过的——再大一点（比如 50vh）整页就会多出一条滚动条。
- 生成位置是站点根的 `public/404.html`，GitHub Pages 会自动拿它兜 404。
- 想改文案直接改 `404.html`；想让 404 页也带个「回首页」链接，在那里加一个 `<a>` 就行。

---

## 14. 点击复制：copy 短代码

正文里任何想让人一键复制的东西（邮箱、命令、密钥）都可以用：

```markdown
{{< copy "a18660203656@163.com" >}}              <!-- 显示内容本身 -->
{{< copy "a18660203656@163.com" "点我复制" >}}    <!-- 自定义显示文字，复制的内容不变 -->
```

| 文件 | 作用 |
|---|---|
| `themes/plain/layouts/shortcodes/copy.html` | 输出 `<button class="copy-btn" data-copy="…"><span class="copy-tip">图标 + 点击复制</span></button>` |
| `baseof.html` 的 `.copy-btn` / `.copy-tip` | 文字保持链接色 + 虚线底边；提示是绝对定位在文字正上方的深色小胶囊（`left:50%` + `translateX(-50%)`，`bottom: calc(100% + 6px)`） |
| `baseof.html` 末尾那段脚本 | 事件委托点击 `.copy-btn` → 优先 `navigator.clipboard.writeText`，失败或不可用时退化成 `textarea` + `execCommand('copy')` |

交互（原文文字从头到尾不变）：

| 时机 | 表现 |
|---|---|
| 悬停 / 键盘聚焦 | 提示立刻浮现（无过渡延迟）：📋 点击复制 |
| 点击后 | 提示文字变「复制成功」、底色变绿；**正文里的邮箱文字不动**；1.2 秒后提示复原 |
| 移动端（没有 hover） | 点击时 `.copied` 类让提示临时显示 1.2 秒，同样能看见「复制成功」 |

细节：

- 用 `<button type="button">` 而不是 `<span>`：天然可 Tab 聚焦、Enter/空格触发，
  `:focus-visible` 有描边；提示本身 `aria-hidden="true"` + 按钮上 `aria-label="复制 …"`，
  读屏不会被「点击复制」干扰。
- 提示 `pointer-events: none`，鼠标划过提示本身不会抖。
- 实测：提示中心 x 与按钮中心 x 完全对齐（669 = 669），提示底边比按钮顶边高 6px；
  点击后 `navigator.clipboard.readText()` 读回 `a18660203656@163.com`。
- 目前用在 `content/about.md` 的「✉ 联系我」那行。
