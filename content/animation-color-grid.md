+++
title = '彩色格子的几种算法'
date = '2026-11-28T20:00:00+08:00'
draft = false
tags = ['前端', '生成艺术']
categories = '作品'
+++

逛到 GitHub 的首页发现了很有意思的格子特效背景, 就复现了一下. 可以当博客的背景哦

<!--more-->

# 一、随机颜色的鼠标轨迹

{{< anim name="grid-basic" height="240" >}}

在鼠标划过的格子上显示一个随机颜色，保持 0.5 秒后缩小淡出。趁它还没消失再划回来，颜色不变，重新计时。

```js
const cell = cells.find(e => e.c === col && e.r === row);
if (cell) { cell.t0 = now; return; }

if (now - lastTime < MIN_GAP) return;      // 只限制新格子的生成速度
lastTime = now;
cells.push({ c: col, r: row, t0: now, color: randColor() });
```

```js
// 只随机色相，明度和彩度固定
'oklch(79% 0.11 ' + Math.random() * 360 + ')'
```


# 二、生命游戏版本

{{< anim name="grid-life" height="240" >}}

可以在鼠标处添加细胞格子, 并根据生命游戏的规则演化.

为了防止稳定结构影响阅读体验, 设置了随机的衰减（每代随机消除 0.4%）

最后发现居然还能存在一个稳定结构, 那就是四格方块. 不过有不定期闪烁的四格颜色方块当背景, 好像也蛮有意思的.

(滑翔机飞走了 hhhh)

```js
const n = 周围八格活着的数量;
next[i] = alive[i] ? (n === 2 || n === 3 ? 1 : 0) : (n === 3 ? 1 : 0);
```

# 三、连续变色

{{< anim name="grid-hue" height="240" >}}

随机颜色的变化有点突兀, 试着写了一个连续变化颜色的版本

```js
const hue = (col * 7 + row * 11) % 360;
```

根据屏幕位置规定了每个像素上的颜色映射, 其中的颜色连续变化.
