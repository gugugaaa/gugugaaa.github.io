# OpenCV 10天速成

本包旨在快速回忆起ocv操作, 以供离线环境编程

每天练一个Python文件，每个文件包含：
- 确定性的 `gen_data()` 函数
- 待实现的 `solve()` 函数
- 带 `--gen` 和 `--run` 参数的 `main()` 函数

推荐工作流：
1. `python dayXX_name.py --gen`
2. 打开生成的输入图像/视频，阅读文件中的问题描述
3. 不询问任何AI，实现 `solve()`
4. 运行 `python dayXX_name.py --run`
5. 记录API笔记

建议时间安排：
- 第1天：图像IO、掩码、色彩空间、矩
- 第2天：噪声、滤波、指标
- 第3天：阈值化、CLAHE、形态学
- 第4天：轮廓、连通分量、形状分类
- 第5天：Canny、霍夫直线、仿射旋转纠偏
- 第6天：霍夫圆、基于半径的分类
- 第7天：Harris、Shi-Tomasi、亚像素角点
- 第8天：模板匹配与简单NMS
- 第9天：ORB、BFMatcher、单应性、透视变换
- 第10天：视频IO、帧差分、字典状态跟踪

本包由chatgpt 5.5 pro设计，本人考前练习觉得不错因此分享

本人做的部分效果展示：

day03

<img src="https://i.ibb.co/SD7k8Zqj/sorted.png" width="400" />

day08

<img src="https://i.ibb.co/8Dfrf2Ds/annotated.png" width="400" />
