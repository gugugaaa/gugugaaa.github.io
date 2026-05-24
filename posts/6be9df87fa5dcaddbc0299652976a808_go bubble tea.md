---
title: go bubble tea
date: 2025-11-13T16:02:23Z
tags:
  - Go
  - TUI

---

程序 start：Init() 返回一个 Cmd（可选），框架会运行它。
Cmd 在后台执行（goroutine），执行完 返回一个 Msg。
框架把这个 Msg 发到主循环，调用 Update(model, msg)。
Update 修改 Model，并可以返回下一个 Cmd（或 tea.Batch 多个）。
如果 Update 返回 Cmd，重复步骤 2-4。视图通过 View(model) 渲染。

Cmd 产生 Msg，Msg 驱动 Update，Update 可返回新的 Cmd
