---
title: "Typst 中文空两格"
date: "2026-06-28T03:54:51Z"
tags:
  - Typst
  - Typography
---

#set par(first-line-indent: 2em) - 默认只对第二段起效，标题后第一段会被强制跳过

原因是底层有个 all: false
开关，默认西文排版不缩进第一段

写法：first-line-indent: (amount: 2em, all: true) 

body indent 或者
v(0pt)都没用