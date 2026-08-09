---
title: "tensorBoard"
date: "2026-06-30T02:54:39Z"
tags:
  - TensorBoard
  - DeepLearning
---

--- 服务器 ---
（apt install tmux）
tmux new -s tb
tensorboard
--logdir="/root/logs/efficientnetv2_l/" --port=6006
（ctrl + b 然后 d）
--- 本地 ---
ssh -N -L
6007:localhost:6006 root@js2.blockelite.cn -p 10120
（不要关闭窗口）
--- 浏览器
---
http://localhost:6007