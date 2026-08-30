---
title: "gradio自签本地tls"
date: 2026-08-30T02:55:29.000Z
tags:
  - "Gradio"
  - "FRP"
---

### 情景
- 使用gradio app，
- 健康的frp流量被允许，
- 明文被审查

### 威胁模型
- 审查/木马无法扫描内存
- 没有强制gateway/环境
- 没有fs、syscall级别监听
- 没有解释器级别补丁

### 解法
```mermaid
graph LR
    subgraph 远端
        E["公网 gr App"]
        F["frps"]
    end

    subgraph 本地端
        B["frpc"]
        C["localhost:7860"]
        D["本地 gr App"]
    end

    E -->|"HTTPS"| F
    F -->|"frp tunnel"| B
    B -->|"http2https"| C
    C -->|"Auth"| D

    Y["🛡️ 本地 TLS"] -.-> C
    Z["🛡️ 本地鉴权"] -.-> D
```

### 代码
```python
from __future__ import annotations

import atexit
import os
import subprocess
import tempfile
from pathlib import Path

import gradio.tunneling as tunneling


def _start_tunnel_with_https_upstream(self, binary: str) -> str:
    tunneling.CURRENT_TUNNELS.append(self)

    certificate = self.share_server_tls_certificate
    certificate_line = ""
    if certificate is not None:
        certificate_line = f"tls_trusted_ca_file = {Path(certificate).resolve()}\n"

    config = f"""[common]
server_addr = {self.remote_host}
server_port = {self.remote_port}
tls_enable = true
{certificate_line}disable_log_color = true

[{self.share_token}]
type = http
subdomain = random
use_compression = true
use_encryption = true
plugin = http2https
plugin_local_addr = {self.local_host}:{self.local_port}
plugin_host_header_rewrite = {self.local_host}
"""

    fd, config_path = tempfile.mkstemp(prefix="gradio-frpc-", suffix=".ini")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as config_file:
            config_file.write(config)
        os.chmod(config_path, 0o600)
        command = [binary, "-c", config_path]
        print("[https-upstream patch] frpc config:", config_path, flush=True)
        self.proc = subprocess.Popen(
            command, stdout=subprocess.PIPE, stderr=subprocess.PIPE
        )
        atexit.register(self.kill)
        return self._read_url_from_tunnel_stream()
    finally:
        Path(config_path).unlink(missing_ok=True)


def install() -> None:
    """demo.launch()之前使用以启用本地侧tls"""
    tunneling.Tunnel._start_tunnel = _start_tunnel_with_https_upstream
```
