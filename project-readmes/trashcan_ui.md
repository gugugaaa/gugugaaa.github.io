# trashcan_ui

一个兼容 YOLO 和自定义模型的垃圾检测系统，包含 Flask 后端和 React 前端。
这是对初赛版本的前端改进，核心逻辑还在[原版](https://github.com/gugugaaa/Trash-can-Can)

## 效果

搭配树莓派的竖屏比较舒服

<img src="https://i.ibb.co/0pxct1hw/0-UI.jpg" height=300>

## 安装与运行

### 后端

```python
pip install -r requirements.txt
python app.py
```

### 前端

```bash
cd frontend
npm install
npm start
```

### 注意事项

如果在 Windows PowerShell 中运行 npm 命令时遇到执行策略错误：

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

然后再尝试运行 npm 命令。此设置仅对当前 PowerShell 会话有效。

## 使用方法

1. 启动后端和前端
2. 在浏览器中打开 http://localhost:3000 (开发) 或 http://localhost:5000 (生产)
3. 使用界面上的控制按钮开始/停止检测
4. 可以通过下拉菜单切换不同的摄像头

## 系统要求

- Python 3.8+
- Node.js 14+
- 摄像头


## 效果预览

![preview](assets/images/preview3.png)