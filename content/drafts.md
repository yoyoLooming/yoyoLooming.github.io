+++
title = '草稿箱'
url = '/drafts/'
layout = 'drafts'
draft = true   # 关键：只有 hugo server --buildDrafts 时才会被构建，线上不存在

[_build]
  render = 'always'
  list = 'never'   # 草稿箱自己不进首页 / 时间线 / 归档自检
+++
