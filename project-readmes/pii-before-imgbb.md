# pii-before-imgbb

在通过命令行将图片上传到 [ImgBB](https://imgbb.com/) 之前，在本地使用 YOLO26 模型对面部和其他个人隐私信息（PII）进行模糊处理。基于 PowerShell 脚本实现。

<img src="https://i.ibb.co/QvFyp2Gz/sample.png" alt="sample" width="500" />

## 特点

- **批量处理** — 支持传入文件或文件夹，并返回图片链接
- **人脸模糊** — 人脸检测 + 高斯模糊
- **手动编辑** — 提供 Matplotlib GUI 界面用于微调（模糊 / 纯黑遮挡）
- **剪贴板支持** — 自动将所有生成的链接复制到剪贴板
- **速度优化** — 降采样模糊处理，限制图片长边尺寸

## 依赖

- Windows 和 PowerShell 7+ (`pwsh`)
- [uv](https://docs.astral.sh/uv/)
- [ImgBB API 密钥](https://api.imgbb.com/)

## 安装
## Setup

```powershell
git clone [https://github.com/gugugaaa/imgbb-upload.git](https://github.com/gugugaaa/imgbb-upload.git)
cd imgbb-upload

# 设置 API 密钥（持久化，无需UAC）
[Environment]::SetEnvironmentVariable('IMGBB_API_KEY', 'your-api-key', 'User')

# 创建虚拟环境并安装启动器
.\install.ps1   # 默认安装至 %LOCALAPPDATA%\Programs\imgbb-upload
# 或者指定路径
.\install.ps1 -LinkDir 'D:\tools\bin' # PATH 中的某处
```

## 使用

```powershell
# 常规上传
imgbb photo.jpg
imgbb C:\Users\你的用户名\Pictures
imgbb ./images   # 支持各种路径格式
imgbb -NoResize photo.jpg   # 或者限制长边尺寸，例如 -MaxSize=1920

# 模糊处理
imgbb -RemovePrivacy photo.jpg   # 开启 GUI 即可检查并模糊其他隐私信息
imgbb -Rm -NoGUI photo.jpg       # 'Rm' 缩写

# 复制直链
imgbb -CopyUrl photo1.jpg photo2.png

# 管道操作  
imgbb -PassThru photo.jpg | Select-Object ImageUrl
```
- to **确认**: 点击 Done 按钮
- to **跳过**: 直接关闭 GUI 界面
- to **结束批量任务**: 关闭 pwsh 终端

> 提示：如果中途反悔：所有图片仅在整个批处理任务成功完成后才会一次性上传。

### Model

<img src="https://i.ibb.co/rRpVrJnY/val-batch2-pred.jpg" alt="val-batch2-pred"  width="500" />

**yolo 26 nano** 模型在双 T4 显卡上基于 head-detection-vornn_dataset 训练，大小约 5MB。
[kaggle notebook](https://www.kaggle.com/code/codingbearhsun/head-detection),

```python
epochs=50,
imgsz=640,
batch=32,
```

```result
Box(P      R          mAP50      mAP50-95)
0.895      0.849      0.916      0.455
```

> 该数据集比常规的人脸数据集鲁棒性更强。
> default conf=0.1, 但我仍建议打开 GUI 进行人工检查


## 文件结构

```
imgbb-upload/
├── bin/                  PowerShell CLI
├── privacy/              Python face-blur module
└── models/               YOLO26 face model
```

## License

[AGPL-3.0](LICENSE) — 继承自 [Ultralytics YOLO](https://github.com/ultralytics/ultralytics).

## 引用和致谢

```latex
@software{yolo26_ultralytics,
  author = {Glenn Jocher and Jing Qiu},
  title = {Ultralytics YOLO26},
  version = {26.0.0},
  year = {2026},
  url = {https://github.com/ultralytics/ultralytics},
  orcid = {0000-0001-5950-6979, 0000-0003-3783-7069},
  license = {AGPL-3.0}
}

@misc{head-detection-vornn_dataset,
  title = {head detection Dataset},
  type = {Open Source Dataset},
  author = {Construction Helmet},
  url = {https://universe.roboflow.com/construction-helmet-vlj5b/head-detection-vornn},
  journal = {Roboflow Universe},
  publisher = {Roboflow},
  year = {2023}
}
```
