---
title: "hf space 技巧"
date: "2026-08-21T03:54:43Z"
tags:
  - HuggingFace
  - Gradio
  - Deployment
---

### startup
```python
def _on_startup():
  # clone ComfyUI
  # 安装 ComfyUI 依赖
  # 下载模型
  # 初始化节点
```
这样就不用边下载边浪费 GPU 时间了

### cookies
#### 原因

浏览器显示的space是iframe，但chrome的配置拦截了hf官网对私人space的cookies，导致认证失败

```mermaid
flowchart LR
    A[Gradio SSR 返回静态 HTML] --> B[浏览器显示页面快照]
    B --> C[加载 JS / config / queue API]
    C -->|私有认证成功| D[组件完成 hydration 并可交互]
    C -->|认证 Cookie / Token 未传递| E[资源返回 404]
    E --> F[只剩静态 HTML，按钮无回调]
```
#### 解决
- 好
  - 给 `huggingface.co` 允许第三方 Cookie
  - 清除站点数据后重新登录使用
- 快：duplicate as pulbic

### zero gpu 计时
- build不消耗gpu
- running表示cpu、磁盘在线
- gpu用的时候再接（@spaces.GPU）
- 短时间用了8次会遇到run limit?

> Krea 2画的比flux.1色多了...
