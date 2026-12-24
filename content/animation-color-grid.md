+++
title = '彩色格子的几种算法'
date = '2026-11-28T20:00:00+08:00'
draft = true
tags = ['前端', '生成艺术']
categories = '作品'
+++

可以当博客的背景哦

<!--more-->

# 一、原始格子：随机色 + 缩小消失

{{< anim name="grid-basic" height="240" >}}

站点背景用的就是这套。鼠标划过，格子取一个随机淡色，停 0.5 秒，再缩小淡出。

```js
if (now - lastTime < MIN_GAP) return;      // 时间闸门，太快划过就丢
const key = row * 100000 + col;
if (key === lastKey) return;               // 同一个格子不重复触发

lastTime = now; lastKey = key;
cells.push({ col, row, t0: now, color: randColor() });
```

```js
// 淡色 = 高明度 + 中低饱和
'hsl(' + rand(360) + ',' + rand(26, 48) + '%,' + rand(86, 94) + '%)'
```

另一半在渲染：`age` 过了 HOLD 才开始缩，`size = CELL * (1 - 0.82 * easeOut)`、`alpha` 同步淡出。

坑：同屏格子会越堆越多，得设上限（比如 900 个），超了删最旧的。

# 二、生命游戏：鼠标当种子

{{< anim name="grid-life" height="240" >}}

格子当细胞，跑 Conway 规则，几代之后自己长出形状。

```js
const n = 周围八格活着的数量;
next[i] = alive[i] ? (n === 2 || n === 3 ? 1 : 0) : (n === 3 ? 1 : 0);
```

颜色出生时随机一个，之后不变，只随年龄变淡。开局铺的是方块/闪烁器/滑翔机，不是随机块——随机块两代就死光。

坑：会自己长满，得加衰减（每代随机杀 0.4%）。

# 三、色相场：颜色由位置决定

{{< anim name="grid-hue" height="240" >}}

不给随机色，色相是坐标算出来的。

```js
const hue = (col * 7 + row * 11) % 360;
```

同一个格子永远同一个色，屏幕上就是一层斜向渐变。移动时看到的不是随机彩点，是一块颜色在扫。

坑：系数一样会出明显周期，`7` 和 `11` 这种互质数能避开。
