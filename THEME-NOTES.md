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

| 文件 | `url` | `layout` | `_build` | 作用 |
|---|---|---|---|---|
| `content/_index.md` | — | — | — | 首页正文（渲染在列表上方） |
| `content/timeline.md` | `/timeline/` | `timeline` | `list: never` | 全部文章，按年份分组 |
| `content/archives.md` | `/archives/` | — | `list: never` | 手写的归档链接页（单行、空格分隔） |
| `content/gallery.md` | `/gallery/` | `gallery` | `list: never` | 全站图片墙 |
| `content/random.md` | `/random/` | `random` | `list: never` | 随机跳一篇 |

`[_build] list = 'never'` 的含义：页面照常生成、能访问，但**不出现在任何页面集合里**
（首页最近 5 条、时间线、图片墙的 `site.RegularPages` 都看不到它）。

⚠️ 副作用：`list: never` 的页面**也不会被图片墙扫描到**——因为它不在 `site.RegularPages` 里。
普通文章不受影响。

---

## 3. config.toml 里被主题读取的项

| 键 | 当前值 | 用在哪 |
|---|---|---|
| `title` | yoyo_looming's blog | 页头大标题、`<title>` |
| `params.subtitle` | 我想你 | 页头标题右侧 |
| `copyright` | 2026 yoyo_looming | 页脚 `©` |
| `params.imageMaxHeight` | `60vh` | 正文图片的最大高度（宽度永远不超过阅读栏） |
| `[[menu.main]]` | 时间线 / 档案馆 / 标签 / 图片 / 关于 / surprise me | 页头菜单，按 `weight` 排序 |
| `[taxonomies]` | 只有 `tag` | `category` 已停用，`/categories/` 不再生成 |

---

## 4. CSS 变量（改配色只需要动这四个）

`baseof.html` 的 `:root` 里：

| 变量 | 当前值 | 用途 |
|---|---|---|
| `--accent` | `#555555` | 引用块左侧竖条 |
| `--quote-bg` | `#f2f2f2` | 引用块底色（图片墙标题条用它的 82% 透明版） |
| `--radius` | `4px` | 引用块、缩略图圆角 |
| `--link` | `#4f7196` | **全站统一链接色**（偏灰的蓝，白底对比度约 5:1） |

链接行为统一由一条规则控制：不画下划线，`hover` / 键盘 `focus-visible` 时出现下划线。

---

## 5. 版式细节

- **阅读栏**：`body { max-width: 40em; margin: 0 auto }`，整站单栏居中。
- **正文**：`text-align: justify`（两端对齐）。
- **正文图片**：`width: auto; max-width: 100%; max-height: 60vh` ——
  大图缩到阅读栏宽度或 60vh 高度（取更严的那个），**小图保持原尺寸不放大**。
- **引用块**：浅灰底 + 3px 深灰左竖条 + 4px 圆角。
- **首页**：自我介绍（`.Content`）+「最近的帖子」小标题（Times 1.7em）+ 最近 5 条。
- **列表行**：`YYYY-MM-DD 标题`，正文同字号，日期与标题之间 `0.6em`。

---

## 6. 单图控高：img 短代码

```markdown
{{< img src="/images/x.jpg" alt="说明" >}}                    <!-- 走全局 60vh 默认值 -->
{{< img src="/images/x.jpg" alt="说明" maxHeight="40vh" >}}   <!-- 单独压到 40% 屏高 -->
{{< img src="/images/x.jpg" alt="说明" maxHeight="200" >}}    <!-- 纯数字 = px -->
{{< img src="/images/x.jpg" alt="说明" caption="图注" >}}      <!-- 带下方小字说明 -->
```

高度受限时宽度自动收缩，长宽比不变（`width:auto` + `max-height`）。

---

## 7. 两个 JS 小功能

| 位置 | 功能 | 实现 |
|---|---|---|
| `random.html` | 打开 `/random/` 随机跳到一篇文章 | 构建时把全部文章 URL 输出成 JS 数组，`location.replace` 随机取一个（不留历史记录） |
| `gallery.html` | 图片墙卡片随鼠标倾斜 | `pointermove` 算指针在格子内的相对位置 → `rotateX/rotateY`（最大 10°）+ `scale(1.04)`，`pointerleave` 归位 |

图片墙悬停时底部浮出文章标题，超过 8 个字截断（服务端 `strings.RuneCount` + `substr`，
不是靠 CSS 宽度算的），底色 `rgba(242,242,242,.82)`。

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
| 阅读栏宽度 | `baseof.html` 的 `body { max-width: 40em }` |
| 正文图片高度上限 | `config.toml` 的 `params.imageMaxHeight` |
| 菜单项与顺序 | `config.toml` 的 `[[menu.main]]` 与 `weight` |
| 图片墙每行几格 | `baseof.html` 的 `.gallery { grid-template-columns: repeat(auto-fill, minmax(8em, 1fr)) }` |
| 卡片倾斜幅度 | `gallery.html` 里 JS 的 `var MAX = 10` |
| 标题截断字数 | `gallery.html` 里 `strings.RuneCount … > 8` 与 `substr … 0 8` |
