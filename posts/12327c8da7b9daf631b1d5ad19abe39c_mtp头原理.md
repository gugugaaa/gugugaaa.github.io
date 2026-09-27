---
title: "mtp头原理"
date: 2026-09-23T14:21:21.000Z
tags:
  - "Speculative Decoding"
  - "MTP"
---

### 前向

MTP+主模型

```mermaid
graph TD;
  A["主模型前向得到 h_t"] --> B["MTP 得到 x_t+1"];
  B --> C["MTP 链式的得到x_t+2, x_t+3"];
  C --> D["主模型并行验证所有位置"];
  D --> E{"逐个裁决"};
  E -- "全接受" --> I["白拿一个bonus token"];
  E -- "第k个被拒" --> G["前 k-1 个草稿保留"];
  G --> H["从主模型分布补采该位置 token"];
  H --> I;
  I --> A;
```

### MTP

目标：从很贵的h_t往后多预测几个

`窗前明月光，` --> 傻子都能接着背不止一个词

```mermaid
graph TD
    A[h_t]
    B[假的h_t+1]
    C[h_t+2]
    D[...]

    A--mtp模仿-->B
    subgraph 凑够n-max个
    B--MTP-->C--MTP-->D
    B--共用 LM head-->E[x_t+1]
    C--LM head-->F[x_t+2]
    end
```

> 因为MTP本身很轻，然后链式所以假的h_t+k会累积偏差

### 并行验证

$\text{Attention}(Q, K, V) = \text{softmax}\!\left(\frac{Q K^{\top}}{\sqrt{d_k}} + M\right) V$

mask是掩码：

$$
M =
\begin{bmatrix}
0 & -\infty & -\infty & -\infty \\
0 & 0 & -\infty & -\infty \\
0 & 0 & 0 & -\infty \\
0 & 0 & 0 & 0
\end{bmatrix}
$$

因此，假的x_t+1不受到x_t+3的影响。

就有点像训练时的前向：从seq中能抽出每个位置的logit

#### 拒绝

##### temp=0：

如果x_t+k = 主模型argmax就接受

##### 带温度：

$\text{接受概率} = \min \left( 1, \frac{主模型(\hat{x})}{MTP头(\hat{x})} \right)$

（因为MTP的h_t+1也会有logit，就会有自己的prob了）

> 主模型喜欢的，MTP不喜欢也要接受

#### 白嫖

> 主模型在验证阶段已经算出了假设完全采纳的真实h_t+nmax

如果模型拒绝t+2，那么LM head采样主模型喜欢的一个token

如果模型采纳t+2，那么它顺便算出的h_t+nmax送去LM head采样出x_t+nmax+1

综上，无论如何都能白嫖一个token
