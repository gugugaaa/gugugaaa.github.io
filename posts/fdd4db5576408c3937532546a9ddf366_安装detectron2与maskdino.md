---
title: "安装detectron2与maskdino"
date: 2025-10-27T03:10:05.000Z
tags:
  - "MaskDINO"
  - "CUDA-11.8"
---

我选择的是智星云服务器，ubuntu20.04+cu118，预装的pytorch2.0.0与torchvision0.15.0

在kaggle的python11, cu124环境下可以用detectron2，但是maskdino不行。

安装代码如下：

```bash
--- 可选：智星云服务器专用 ---
（zxy没有编译器）
sudo apt install build-essential ninja-build
（zxy的cuda_home写法有问题，修改）
（我是root用户）
vim /root/.bashrc
source /root/.bashrc
（修改最后三行）
#cuda
export CUDA_HOME=/usr/local/cuda-11.8
export PATH=$CUDA_HOME/bin:$PATH
export LD_LIBRARY_PATH=$CUDA_HOME/lib64:$LD_LIBRARY_PATH
--- 

--- 安装detectron2 ---
pip install "opencv-python" "numpy<2"
（应该用老numpy否则不支持torch）
git clone https://github.com/facebookresearch/detectron2.git
cd detectron2
pip install -e .

--- 安装maskdino ---
pip install git+https://github.com/cocodataset/panopticapi.git
pip install git+https://github.com/mcordts/cityscapesScripts.git
（有些pip错，但是不影响）
cd ..
git clone https://github.com/IDEA-Research/MaskDINO.git
cd MaskDINO
pip install -r requirements.txt
cd maskdino/modeling/pixel_decoder/ops
sh make.sh

--- 导入maskdino ---
（因为maskdino不支持pip安装）
export PYTHONPATH=/root/MaskDINO:$PYTHONPATH
（这样就可以import了）
cat << 'EOF' > test.py
import detectron2, maskdino
print('hello')
EOF
```

教训就是，去官网看install.md，不要问perplexity，老项目尽量用cu118的镜像，他对应的torch版本低
