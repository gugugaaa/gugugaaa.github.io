---
title: "obsidian cli打开"
date: "2026-06-24T04:12:19Z"
tags:
  - Obsidian
  - CLI
---

obsidian URI `open?path=绝对路径` 对未注册 vault 会报 Vault not found，它只在已知 vault 上下文里解析路径，别当主入口，只当 fallback

Obsidian CLI 的 `open` 不是裸接 Windows 路径，裸传 `F:\xxx` 会报 Missing required parameter，正确格式是 `vault=xxx open path=Home.md`

`help` 报 installer out of date 不用管，不影响命令执行，别拿 help 当可用性判断

没有 create vault 命令，新目录不会自动进 `vaults verbose`，得手动往 `%APPDATA%\obsidian\obsidian.json` 的 vaults 数组里塞一条路径，然后 `Obsidian restart` 才认

改 `obsidian.json` 前先备份，挂了能救

按钮语义应该是“打开学生 Vault”，不是打开单个文件。首次点击流水线：生成 `Home.md` -> 写 json 注册 vault -> restart -> `open path=Home.md`

之后查状态或打开：
```powershell
Obsidian vaults verbose
Obsidian vault=xxx open path=Home.md
```

vault 根目录直接拿 `generated/resources/student-<id>/`，前后端读同一批 md，不另建镜像目录

后面要扩就继续 `student-<id>` 命名，想更好看再补标签、学习路径、主题互链