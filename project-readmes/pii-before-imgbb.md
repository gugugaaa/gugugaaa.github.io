# pii-before-imgbb

Blur faces (by local YOLO26) and other PIIs Before Upload images to [ImgBB](https://imgbb.com/) from the command line. Powershell scripts. 

<img src="https://i.ibb.co/QvFyp2Gz/sample.png" alt="sample" width="500" />

## Features

- **Batch** — pass files or folders, get back URLs
- **Face blur** — face detect + Gauss blur
- **Manual edit** — plt GUI for fine-tuning (blur / blackout)
- **Clipboard** — copies all URLs to clipboard
- **Speed** — downscale blur, clamp long edge

## Prerequisites

- Windows with PowerShell 7+ (`pwsh`)
- [uv](https://docs.astral.sh/uv/) (Python package manager)
- An [ImgBB API key](https://api.imgbb.com/)

## Setup

```powershell
git clone https://github.com/gugugaaa/imgbb-upload.git
cd imgbb-upload

# Set your API key (persistent, user-level)
[Environment]::SetEnvironmentVariable('IMGBB_API_KEY', 'your-key-here', 'User')

# venv and launcher
.\install.ps1   # %LOCALAPPDATA%\Programs\imgbb-upload
# or
.\install.ps1 -LinkDir 'D:\tools\bin' # somewhere in your PATH
```

## Usage

```powershell
# Normal upload
imgbb photo.jpg
imgbb C:\Users\your-user-name\Pictures
imgbb ./images   # supports path in both styles
imgbb -NoResize photo.jpg   # or clamp the long edge to -MaxSize=1920

# Blur faces
imgbb -RemovePrivacy photo.jpg   # With gui you can check and blur other PIIs
imgbb -Rm -NoGUI photo.jpg       # 'Rm' is alias to RemovePrivacy

# Copy direct links
imgbb -CopyUrl photo1.jpg photo2.png

# Pipeline  
imgbb -PassThru photo.jpg | Select-Object ImageUrl
```
- to **comform**: press Done btn
- to **skip**: close the GUI
- to **end batch**: close the pwsh

> If u change your mind: all images will be uploaded at once only after the whole batch succeed.

### Model

<img src="https://i.ibb.co/rRpVrJnY/val-batch2-pred.jpg" alt="val-batch2-pred"  width="500" />

**yolo 26 nano** trained on head-detection-vornn_dataset on t4*2, ~5MB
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

> this dataset is more robust than those face datasets. 
> default conf=0.1, but still I suggest open GUI and check 


## Project Structure

```
imgbb-upload/
├── bin/                  PowerShell CLI
├── privacy/              Python face-blur module
└── models/               YOLO26 face model
```

## License

[AGPL-3.0](LICENSE) — inherited from [Ultralytics YOLO](https://github.com/ultralytics/ultralytics).

## Cites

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
