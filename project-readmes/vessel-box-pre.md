# vessels-box-v2

YOLO 格式的实验室玻璃器皿检测数据集。

## 类别

共 3 类：

- `0` graduated cylinder：量筒，694 个bbox
- `1` beaker：烧杯，568 个bbox
- `2` volumetric flask：容量瓶，660 个bbox

<img src="https://i.ibb.co/2Yvmt2qr/0-label-preview-3col.png" width=500>

## 数据划分

- 总图片数：1127
- 训练集：901
- 验证集：226

目录结构：

```text
train/images
train/labels
valid/images
valid/labels
data.yaml
```

## 图片尺寸

所有训练和验证图片均为 `640 x 640`，长宽比为 `1:1`。压缩后平均每张约 58 KB，最大约 130 KB。

## 标签情况

标签为标准 YOLO 检测格式：

```text
class_id x_center y_center width height
```

其中坐标均为归一化数值。数据集中存在一张图片包含多个目标框的情况：

- 1 个标签：593 张
- 2 个标签：361 张
- 3 个标签：117 张
- 4 个标签：30 张
- 5 个标签：22 张
- 6 个标签：2 张
- 7 个标签：2 张

多标签图片共 534 张，例如 `image1211.png`。
