# 量筒Pose数据集

## 概览

| 项目 | 数量 |
|------|------|
| 原图总计 | 474 张 |
| train | 380 张 (80%) |
| valid | 94 张 (20%) |

5个点：
```json
{0: 'tip', 1: 'mouth_center', 2: 'bottom_outer', 3: 'top_quarter', 4: 'bottom_quarter'}
```

<img src="https://i.ibb.co/MkDPMTp5/cylinder-pose-keypoint-examples.png" width=500>

## 遮挡/缺省情况

**规则**：

数据集是 kpt_shape: [5, 2]，没有 visibility 字段；

`(x, y) == (0, 0)` 表示缺省

- 0 tip：18 次，3.80%
- 1 mouth_center：6 次，1.27%
- 2 bottom_outer：13 次，2.74%
- 3 top_quarter：38 次，8.02%
- 4 bottom_quarter：27 次，5.70%

## 制作方式

从仪器和操作数据集中，用 yolo 截取量筒bbox，人工标注 `tip`,`mouth_center`,`bottom_outer`，

其余等比例生成并人工微调

## 使用

建议往外zero pad到正方形输入模型，很有可能模型会在两侧额外各预测出一套关键点，可以后处理只截取画面正中间的分类结果。