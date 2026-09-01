---
title: gpt读wallx-xly注释版
date: 2026-09-01T01:11:11Z
tags:
  - vla
  - wallx
  - lerobot

---

这个仓库本质上是一个基于 Qwen2.5-VL 的 VLA 微调系统：输入多视角图像、语言指令和机器人本体状态，输出未来一段时间的连续动作。默认训练主线是 flow matching，AR 文本/动作 token loss 只是辅助分支。

## 1. 流程图


```mermaid
flowchart TD
    A[x2robot 原始采集数据] --> B[x2robot2lerobot.py]
    B --> C[LeRobot v3 数据集]
    C --> D[compute_norm_stats.py]
    D --> E[norm_stats.json]

    Y[训练 YAML] --> F[load_config]
    C --> G[LeRobotDataset]
    E --> G

    F --> H[FSDPTrainer]
    G --> I[PreprocessedDataset]
    I --> J[DataCollator]

    J --> K[input_ids / image tensors]
    J --> L[归一化 proprioception]
    J --> M[归一化 action chunk + sample_time]

    K --> N[Qwen2.5-VL vision encoder]
    L --> O[proprioception projection]
    M --> P[ActionProcessor 加噪和投影]

    N --> Q[多模态 Qwen decoder]
    O --> Q
    P --> Q

    Q --> R[flow action head]
    R --> S[Flow MSE loss]
    Q --> T[可选语言 CE loss]

    S --> U[总 loss]
    T --> U
    U --> V[反向传播]
    V --> W[梯度裁剪]
    W --> X[AdamW / DMuon]
    X --> Z[FSDP checkpoint]
```

主要入口是：

- [train_fsdp.py](https://github.com/X-Square-Robot/wall-x/blob/main/wall_x/trainer/fsdp_trainer/train_fsdp.py)
- [fsdp_trainer.py](https://github.com/X-Square-Robot/wall-x/blob/main/wall_x/trainer/fsdp_trainer/fsdp_trainer.py)
- [arrange_3_flowers_wrc_red.yml](https://github.com/X-Square-Robot/wall-x/blob/main/workspace/example/arrange_3_flowers_wrc_red.yml)

启动命令：

```
torchrun --nproc_per_node=4 \
  wall_x/trainer/fsdp_trainer/train_fsdp.py \
  --config workspace/example/arrange_3_flowers_wrc_red.yml
```

每个进程绑定一张 GPU，使用 NCCL 初始化分布式通信。示例配置启用 FSDP、bf16、4 卡训练。

>🐻note🐻
>
> fsdp是多卡训练的策略：(fully sharded（分片） data para)
> 以前：每张卡存完整模型
> fsdp：每张卡存一部分，fsdp会综合起来
> 节省显存，但浪费通信
>
---

## 2. 数据转换

### 2.1 原始 x2robot 数据转 LeRobot

原始数据转换入口是：

- [x2robot2lerobot.py](https://github.com/X-Square-Robot/wall-x/blob/main/x2robot2lerobot.py)
- [arrange_3_flowers_wrc_red_x2robot2lerobot.json](https://github.com/X-Square-Robot/wall-x/blob/main/workspace/data_config/arrange_3_flowers_wrc_red_x2robot2lerobot.json)

转换配置指定：

```
{
  "fps": 20,
  "cam_mapping": {
    "faceImg": "face_view",
    "leftImg": "left_wrist_view",
    "rightImg": "right_wrist_view"
  }
}
```

数据输出为 LeRobot v3 目录，至少需要：

```
meta/
data/
videos/
```


>🐻note🐻
>
> x2robot是自变量公司官方的格式
> lerobot v3 格式:
>```
> dataset/
> ├── meta/
> │   ├── info.json
> │   ├── stats.json
> │   ├── tasks.parquet
> │   └── episodes/
> │       └── chunk-000/
> │           └── file-000.parquet
> │
> ├── data/
> │   └── chunk-000/
> │       └── file-000.parquet
> │
> └── videos/
>     └── <camera_key>/
>         └── chunk-000/
>             └── file-000.mp4
>```
>
> data/file-000.parquet - 存某个episode的：
>```
> frame 0
>     state
>     action
>     timestamp
>     episode_index
>     frame_index
>     ...
>
> frame 1
>     ...
>```
>
> meta/file-000.parquet - 存某个episode的：
>```
> episode_index    dataset_from_index    dataset_to_index
> --------------------------------------------------------
> 0                0                     199（帧数）
> 1                200                   399
> 2                400                   650
>```
>
> meta/tasks.parquet - episode 待会儿引用 `task_index` 
>```
> task_index | task
> -----------|-------------------------
> 0          | Pick up the red cube
> 1          | Put the cube in the box
> 2          | Open the drawer
>```
>
> `stats.json` - 用于归一化
>```
> {
>   "observation.state": {
>     "mean": [...],
>     "std": [...],
>     "min": [...],
>     "max": [...]
>   },
>   "action": {
>     "mean": [...],
>     "std": [...],
>     "min": [...],
>     "max": [...]
>   }
> }
>```
>

训练所需字段：

```
observation.state
action
observation.images.faceImg
observation.images.leftImg
observation.images.rightImg
task
frame_index
```

>🐻note🐻
>
> 这个表述有点模糊。`observation.images.faceImg`等于刚才提到的camera key，因此视频文件是比如
> `libero_spatial/videos/observation.images.image/chunk-000/file-000.mp4`
>

插花示例中，磁盘上的 `state` 和 `action` 是 26 维，但训练真正使用的是：

##### state和action的顺序
```
左臂末端位置       3
左臂末端旋转 6D    6
左夹爪              1
右臂末端位置       3
右臂末端旋转 6D    6
右夹爪              1
----------------------
有效维度            20
action_padding       6
模型动作槽位        26
```

>🐻note🐻
>
> 什么叫6D:
> 位姿(ros学的) = translation + rotation
> rotation表示为欧拉角（rpy，或者叫zyx）或者四元数形式
>
> 欧拉角有突变/万向节锁，不适合神经网络，
> 因此欧拉角转旋转矩阵(3x3)
>
> 矩阵第三行可以用前6项由3轴的垂直关系(r3 = r1 x r2)推出，
> 因此这里存前6行
>
> DoF：degrees of freedom 自由度
>
> pad那6维估计是这个任务用不到的底盘、升降那些
>


`action_padding` 是虚拟尾部，不代表真实预测的机器人自由度。

---

## 3. 归一化

训练前执行：

```
python scripts/compute_norm_stats.py \
  --train_config workspace/example/arrange_3_flowers_wrc_red.yml
```

对应代码：

- [compute_norm_stats.py](https://github.com/X-Square-Robot/wall-x/blob/main/scripts/compute_norm_stats.py)

脚本读取：

- 数据路径
- `task.dof_config`
- `task.agent_pos_config`
- `task.action_horizon`
- state/action 的 key mapping

然后从 parquet 中提取 state/action，不读取视频，计算：

```
mean
std
q01
q99
```

实际训练使用的是 q01 到 q99 的 min-max 归一化：

$$ x_{\text{norm}} = 2\cdot \frac{x-q_{01}}{q_{99}-q_{01}} -1 $$

>🐻note🐻
>
> q01：quantile 1，即 1%的数据小于它（下界）
>

并裁剪到：

$$ [-1,1] $$

仓库还专门保证了统计脚本和训练 loader 的几何变换一致：

- 如果配置使用 `rotation_6D`，原始 3D Euler 旋转会转换为 6D 表示。
- 如果配置含 `_relative`，动作会转成相对于当前 proprioception 的位姿差。
- 末尾的 `action_padding` 使用虚拟统计值，并通过 mask 阻断 loss。

---

## 4. YAML 配置

示例配置中最关键的部分是：

```
task:
  action_horizon: 32
  action_horizon_flow: 32
```

>🐻note🐻
>
> 要相同。
> 前者用于构造数据
>```python
> delta_timestamps = {
>     key_mappings["action"]: [
>         t / dataset_fps
>         for t in range(dataload_config.get("action_horizon", 33) - 1)
>     ],
> }
>```
>
> 后者是推理/验证的参数
>

这表示每个样本预测未来 32 帧：

$$ A \in \mathbb{R}^{B\times 32\times 26} $$

其中：

- $B$：batch size
- $32$：未来动作时间长度
- $26$：模型动作槽位宽度

示例超参：

```
batch_size_per_gpu: 4
gradient_accumulation_steps: 4
```

四张 GPU 的有效 batch size：

$$ 4\text{ samples/GPU} \times 4\text{ GPUs} \times 4\text{ accumulation} =64 $$

优化器是 AdamW：

```
learning_rate: 5e-5
betas: [0.9, 0.95]
weight_decay: 1e-8
max_grad_norm: 1.0
```

学习率使用 cosine scheduler：

```
warmup: 1000 steps
total: 200000 steps
min_lr: 1e-6
```

---

## 5. LeRobot loader构造样本

主要代码：

- [loader.py](https://github.com/X-Square-Robot/wall-x/blob/main/wall_x/data/backends/lerobot/loader.py)
- [build.py](https://github.com/X-Square-Robot/wall-x/blob/main/wall_x/data/backends/lerobot/build.py)

### 5.1 episode 划分

`load_lerobot_data()` 先读取 episode 数量，再按配置切分：

```
95% train episodes
5% test episodes
```

然后建立 LeRobotDataset，并用 `delta_timestamps` 取未来动作窗口。

由于数据帧率是 20 FPS，动作 horizon 为 32，因此读取：

```
当前帧 t
未来帧 t+1
...
未来帧 t+31
```

>🐻note🐻
>
> 后面提的“步长” = 1/视频FPS
>

### 5.2 图像处理

`_vision_preprocess()` 对每一帧的三个相机：

1. 转换通道顺序；
2. 还原为 PIL 图像；
3. 按配置缩放；
4. 通过 Qwen 的 `smart_resize` 调整为视觉编码器可接受的尺寸；
5. 后续由 `AutoProcessor` 转成 pixel values。

三视角分别对应：

```
face_view
left_wrist_view
right_wrist_view
```

### 5.3 state/action 处理

loader 会：

1. 从磁盘读取 `observation.state` 和 `action`；
2. 截掉训练布局之外的尾部自由度；
3. 必要时把 Euler 旋转转成 6D；
4. 如果键名包含 `_relative`，计算相对位置/相对旋转；
5. 生成文本指令；
6. 生成：

```
{
    "image_inputs": ...,
    "text": ...,
    "action": ...,
    "agent_pos": ...,
    "frame_index": ...
}
```

---

## 6. DataCollator

对应 [loader.py](https://github.com/X-Square-Robot/wall-x/blob/main/wall_x/data/backends/lerobot/loader.py) 中的 `DataCollator`。

它把一批样本整理成模型真正接受的 batch。

### 6.1 state

原始 state：

```
[B, 1, state_dim]
```

如果没有额外历史，第二维就是 1。

处理过程：

1. `torch.stack`
2. NaN 转 0
3. 创建 `agent_pos_mask`
4. 使用 state 的 q01/q99 归一化
5. 尾部补零到模型 state 宽度
6. 将补齐维度的 mask 设为 0

最终得到：

```
proprioception: [B, 1, 26]
agent_pos_mask: [B, 1, 26]
```

>🐻note🐻
>
> 夹爪的0~1是连续值
>
> state和action的关节安排相同。配置在yaml里面
>

### 6.2 action

动作原本是：

```
[B, 32, 20]
```

如果模型槽位需要 26 维，就尾部补 6 个零：

```
action_chunk: [B, 32, 26]
dof_mask:     [B, 32, 26]
```

其中 padding 维度：

```
dof_mask[..., 20:26] = 0
```

这样模型虽然保留 26 维统一动作接口，但 flow loss 不会从虚拟尾部反传。

>🐻note🐻
>
> 模型输出的一帧的action -- 归一化 -- 拿来用
> 作为“目的”而不是求力矩
>```mermaid
> flowchart LR
>     A[LeRobot] -- 目的 --> B[sdk]
>     B -- 指令 --> C[电机芯片]
>     C -- PID --> D((电流))
>```
>
> $(\text{State}_t,\text{图像}_t,\text{任务}) \rightarrow \text{Action}_{t+1}$
>
> 插花demo：
> 爪子开合：绝对
> 别的位姿：相对
>
> 目标 = 用action来更新state：
> 位置更新：$p_{\text{target}}=p_{\text{state}}+\Delta p$
> 角度更新：$R_{\text{target}} = \Delta R \times R_{\text{state}}$
> 这里delta就是action
> 角度：先统一成旋转矩阵，在3x3矩阵相乘
>

### 6.3 文本和特殊 token

DataCollator 调用 `preprocesser_call()`：

- 文本 tokenize；
- 生成 `<|image_pad|>` 对应视觉 token；
- 插入 `<|propri|>` 本体状态槽位；
- 插入 `<|action|>` 动作槽位；
- 生成 `attention_mask`；
- 生成语言模型 `labels`。

>🐻note🐻
>
> <|image_pad|>会被替换成vit输出的embd
> （等等等，这些“槽位”pad占位符都会被替换成  数值）
>
> 输入到qwen  decoder的：
> $X_0 = [ E_{\text{text}}, E_{\text{vision}}, E_{\text{state}}, E_{\text{action}} ] \in \mathbb{R}^{B\times L\times H}$
>

只有 assistant 回复区域的`action fast`参与 AR 交叉熵，系统提示词和用户指令都被设为 `-100` 忽略。

>🐻note🐻
>
> label是自回归的答案，这里表示答案是-100，`CrossEntropyLoss`再传参数叫他忽略-100
>

`<|action|>` 和 `<|propri|>` 本身也被排除在 CE loss 之外。

---

## 7. 模型结构

Qwen2.5-VL-3B：

- hidden size：2048
- decoder layers：36
- attention heads：16
- KV heads：2

>🐻note🐻
>
> kv头：GQA（分组查询注意力）
>```
>               ┌─ Q1
>               ├─ Q2
>               ├─ Q3
>               ├─ ...
> K1,V1 ────────┤─ Q8
>
>               ┌─ Q9
>               ├─ Q10
>               ├─ ...
> K2,V2 ────────┤─ Q16
>```
> 节省kv cache
>
> 训练输入的内容：
>```
> <|im_start|>system
> You are a stupid robot.
> <|im_end|>
>
> <|im_start|>user
> Observation:
> face_view: <|vision_start|>多个<|image_pad|><|vision_end|>
> left_wrist_view: ...
> right_wrist_view: ...
>
> Instruction:
> Fold the shirt.
> Proprioception: <|propri|> -- 26维当前状态（yml也支持多步历史）
> <|im_end|>
>
> <|im_start|>assistant -- 相当于预期的推理输出内容，因为是在训练不是推理
> <|action_fast|> -- 自回归(ar)分支 离散
> <|im_end|>
>
> <|action|> ... <|action|>32步pad  -- flow分支 连续
>```
>
>
>

- vision depth：32
- vision hidden size：1280
- visual output hidden size：2048
- vocab size：约 152k

本地模型配置见：

- [qwen2_5_moe_flash.json](https://github.com/X-Square-Robot/wall-x/blob/main/workspace/models_config/qwen2_5_moe_flash.json)
- [configuration_qwen2_5_vl.py](https://github.com/X-Square-Robot/wall-x/blob/main/wall_x/model/qact/qwen2_5/configuration_qwen2_5_vl.py)

WALL-X 在 Qwen2.5-VL 上增加了：

1. proprioception projection；
2. action processor；
3. action token；
4. flow action head；
5. action-specific MoE 路由；
6. action/语言 token 的联合 attention；
7. action flow loss。

默认示例中：

```
attention_moe: false
mlp_moe: true
```

也就是说 attention 不是 MoE，但 MLP 可以针对语言 token 和动作 token 使用不同专家。

---

## 8. 前向

核心代码：

- [modeling_qwen2_5_vl_act.py](https://github.com/X-Square-Robot/wall-x/blob/main/wall_x/model/qact/qwen2_5/modeling_qwen2_5_vl_act.py)
- [vla_mixin.py](https://github.com/X-Square-Robot/wall-x/blob/main/wall_x/model/core/vla_mixin.py)
- [processor.py](https://github.com/X-Square-Robot/wall-x/blob/main/wall_x/model/core/action/processor.py)

### 8.1 文字 token embedding

模型首先执行：

```
inputs_embeds = self.model.embed_tokens(input_ids)
```

### 8.2 图像 embedding

图像经过 Qwen vision encoder：

```
image_embeds = self.visual(pixel_values, grid_thw=image_grid_thw)
```

然后通过 `masked_scatter` 把文本序列中对应的 `<|image_pad|>` 位置替换成视觉 embedding。

### 8.3 proprioception embedding

归一化后的本体状态进入：

```
proprio_proj: Linear(state_dim -> state_hidden_size)
```

如果配置启用 mask 拼接，实际输入是：

$$ [\text{state},\text{state mask}] $$

投影后再写入 `<|propri|>` 所在位置。

>🐻note🐻
>
> 这是对连续（state）的投影
> 也有 `use_state_string_representation = True`支持离散，demo没用上。
>

### 8.4 action flow embedding

训练时 action processor 做三件事：

1. 采样噪声 $\epsilon$；
2. 采样等级 $t$；
3. 构造 noisy action。

公式是：

$$ x_t=(1-t)\epsilon+t x_1 $$

其中：

- $x_1$：归一化后的真实动作 chunk；
- $\epsilon$：标准高斯噪声；
- $x_t$：当前噪声等级下的动作。

目标 flow 是：

$$ v^*=x_1-\epsilon $$

然后将 noisy action 和时间编码送入 action MLP：

```
noisy_action + dof_mask
        ↓
w1
        ↓
time embedding
        ↓
w2 / w3
        ↓
action hidden embedding
```

最后 action hidden embedding 替换输入序列中的 `<|action|>` token。

训练时 action token 的数量对应 action horizon，因此动作分支的隐藏状态为：

```
[B * 32, hidden_size]
```

>🐻note🐻
>
>
> 补课：
> Flow：噪声-->动作
> 这里t应该理解为噪音的比例，
> 比如输入6.5=真值6+噪音0.5，目的是flow头输出6 --> 求MSE
>
>
> 如前文所述，qwen的hidden dim = 2048
>
> 因此训练用的输入最终形状是，
>```
> X[0]  = 系统文本向量       [2048]
> X[1]  = 用户文本向量       [2048]
> X[2]  = 图像 patch 向量     [2048]
> ...
> X[k]  = 当前状态向量       [2048]  （[26] -> Linear -> [2048]）
> ...
> X[m]  = 第 1 步动作向量     [2048]
> X[m+1]= 第 2 步动作向量     [2048]
> ...
> X[m+31] = 第 32 步动作向量  [2048]
>```
>
---

## 9. Loss

### 9.1 Flow loss

对应 [processor.py](https://github.com/X-Square-Robot/wall-x/blob/main/wall_x/model/core/action/processor.py) 的 `flow_loss()`。

动作 hidden state 先经过：

```
action_proj_back: Linear(action_hidden_size -> action_dim)
```

得到预测速度：

$$ \hat v_\theta(x_t,t) $$

默认配置不是 x-pred，因此 loss 是：

$$ \mathcal{L}_{flow} = \operatorname{MSE} \left( \hat v_\theta, x_1-\epsilon \right) $$

逐元素 loss 之后乘以 `dof_mask`（后6个无效的pad不算MSE）：

$$ \mathcal{L}_{flow} = \frac{ \sum_{b,t,d} m_{b,t,d} \left(\hat v_{b,t,d}-v^*_{b,t,d}\right)^2 }{ \sum_{b,t,d}m_{b,t,d} } $$

所以 `action_padding` 的 6 个维度不会产生梯度。

### 9.2 AR cross entropy

如果 batch 中存在有效语言 labels，模型还计算：

$$ \mathcal{L}_{AR} = \operatorname{CrossEntropy} \left( \text{lm\_head}(h_{<t}), y_t \right) $$

示例配置：

```
flow_loss_weight: 1.0
ar_loss_weight: 0.01
```

总 loss：

$$ \mathcal{L} = 1.0\cdot\mathcal{L}_{flow} + 0.01\cdot\mathcal{L}_{AR} $$

因此当前插花微调的主要学习信号是连续动作 flow loss，AR loss 只占很小比例。

>🐻note🐻
>
> 补课：
> AR：自回归
> 离散的每个token对应的logits -- softmax得概率 -- 和答案比对（CE）
>
> action本来是小数（连续），用专门的action tokenizer强行转成离散的token，纳入qwen的词表，
> 因此模型可以空口说出`<|action_token_666|>`，就相当于llm的per word loss，
> （32步action那个是专门的连续动作头，这里action fast是decoder直出）
>

---

## 10. Decoder

Qwen decoder 收到的是混合序列：

```
视觉 token
语言 token
proprioception token
action token
```

模型通过：

- attention；
- RoPE / M-RoPE；
- action token 类型；
- `moe_token_types`；
- action-specific MLP expert；
- action attention mask；

来联合处理图像、指令、状态和动作。

动作 token 和语言 token 会根据 token type 进入不同的处理路径。对于 action token，最终 hidden state 会被 action head 解码为 26 维动作速度。

---

## 11. FSDP 训练循环

真正的训练循环在：

- [base_trainer.py](https://github.com/X-Square-Robot/wall-x/blob/main/wall_x/trainer/fsdp_trainer/base_trainer.py)
- [fsdp_trainer.py](https://github.com/X-Square-Robot/wall-x/blob/main/wall_x/trainer/fsdp_trainer/fsdp_trainer.py)

每个 micro-step：

1. 从 DataLoader 取 batch；
2. 递归移动到当前 GPU；
3. bf16 autocast；
4. 调用：

```
outputs = adapter.forward(model, batch)
```

5. 取出 `outputs.loss`；
6. 除以 gradient accumulation steps；
7. 反向传播；
8. 如果还没到 accumulation 边界，使用 `no_sync`；
9. 累积满 4 个 micro-step 后：
    - 聚合梯度；
    - 统计各模块 grad norm；
    - 梯度裁剪到 1.0；
    - optimizer step；
    - zero grad；
    - scheduler step；
    - 记录 W&B；
    - 必要时保存 checkpoint。

有效计算顺序是：

```
loss / 4
    ↓
backward
    ↓
4 次 micro-step 累积
    ↓
gradient clip
    ↓
optimizer.step()
    ↓
scheduler.step()
```

---

## 12. Checkpoint 行为

保存逻辑在：

- [checkpoint_io.py](https://github.com/X-Square-Robot/wall-x/blob/main/wall_x/trainer/fsdp_trainer/checkpoint_io.py)

保存目录类似：

```
arrange_3_flowers_wrc_red/
└── 3_50000/
    ├── model.safetensors
    ├── optimizer.pt
    ├── scheduler.pt
    ├── config.yml
    ├── norm_stats.json
    ├── preprocessor_config.json
    └── tokenizer files
```

有一个容易混淆的区别：

- `resume_from` 指向单个 `model.safetensors`：只加载模型权重，optimizer/scheduler 重新开始；
- `resume_from` 指向 checkpoint 目录：可以恢复模型、optimizer、scheduler、step、epoch，以及部分数据位置状态。

预训练时通常是：

```
model:
  pretrained_path: Qwen2.5-VL-3B-Instruct

checkpoint:
  resume_from: wall-oss-0.5/model.safetensors
```

也就是：

- Qwen checkpoint 提供基础 VLM 参数；
- Wall-OSS checkpoint 提供已经训练好的 VLA 权重；
- 当前 YAML 再覆盖 action/state 配置。

---

## 13. 推理流程

推理入口：

- [run_serving.sh](https://github.com/X-Square-Robot/wall-x/blob/main/scripts/run_serving.sh)
- [draw_openloop_plot.py](https://github.com/X-Square-Robot/wall-x/blob/main/scripts/draw_openloop_plot.py)

训练时：

```
真实 action chunk
→ 加噪
→ 预测 flow
→ 计算 MSE
```

推理时：

```
纯噪声 action
→ 多次 flow integration
→ 得到预测 action chunk
→ 反归一化
→ 发送给机器人或仿真器
```

默认推理使用 10 个 flow integration steps。

---

## 14. chatgpt发现的问题

### 14.1 当前验证集不是最初的 test episodes

代码先按 episode 做了：

```
95% train episodes
5% test episodes
```

但 `PreprocessedDataset` 接收到的只有 `train_dataset`，随后又对它执行：

```
95% train split
5% val split
```

所以当前训练实际是：

```
原始全部数据
├── 95% episodes 被选入训练池
│   ├── 95% frames 用于训练
│   └── 5% frames 用于 validation
└── 5% episodes 只被记录，没有真正进入 val loader
```

也就是说，所谓 validation 不是那 5% held-out episodes，而是训练 episode 内再次随机切出来的部分。

这是梳理 pipeline 时非常值得指出的地方。

### 14.2 `action_horizon` 会在 legacy data config 中加 1

`get_data_configs()` 会把配置的 horizon 加 1：

```
data_config["action_horizon"] += 1
```

因此 YAML 写 32，内部时间戳实际生成 33 个边界，最终动作窗口是当前帧之后的 32 帧。不能只看到 `+1` 就认为模型预测了 33 个动作。

### 14.3 `action_padding` 不是可学习的真实动作

它只是为了兼容 Wall-OSS-0.5 的统一 26 维动作接口：

```
20 个真实双臂自由度
+ 6 个虚拟尾部维度
```

DataCollator、flow loss mask 和 normalizer padding 三处共同保证这些维度不影响训练。

### 14.4 验证频率和 epoch 验证同时存在

示例中：

```
val_interval: 1000000
epoch_save_interval: 1
```

训练循环每个 epoch 结束还会调用一次 `val_loop()`，因此即使 `val_interval` 很大，仍然会每个 epoch 验证。

### 14.5 README 与入口命令存在轻微差异

README 中同时出现：

```
python -m wall_x.trainer.fsdp_trainer.train_fsdp
```

和：

```
torchrun wall_x/trainer/fsdp_trainer/train_fsdp.py
```

实际多卡训练应采用 `torchrun`。单卡也仍然需要正确初始化 distributed/NCCL 环境，不能把它当成普通的单进程脚本理解。

---

## 

Wall-X 的训练过程是：先把 x2robot 采集数据转换成 LeRobot v3，再按任务 DOF 配置截取双臂状态和动作、把旋转转换成 6D、计算归一化统计；每个样本提供三视角图像、语言指令、当前本体状态和未来 32 帧动作。DataCollator 将这些内容编码成 Qwen2.5-VL 的多模态 token 序列，并对真实动作 chunk 加高斯噪声，构造 flow-matching 训练目标。视觉特征、语言 token、本体 embedding 和 noisy action embedding 一起经过 Qwen decoder，动作 token 的 hidden state 通过 action head 预测 flow，使用带 DOF mask 的 MSE 作为主损失，同时可选地对 assistant 文本计算较小权重的 AR 交叉熵。最后通过 FSDP、bf16、梯度累积、梯度裁剪和 AdamW/DMuon 更新模型，并周期性保存模型、优化器、调度器和数据配置。
