# ascii-gram

文本描述 -> ASCII 图数据集，用于指令微调。

## 文件

| 文件 | 说明 |
|------|------|
| `alpaca_dataset_v2.jsonl` | 整理后的指令数据，2147 条，Alpaca 格式 |
| `code/build_dataset.py` | 清洗规则 |
| [原始数据: asciidiagrams](https://asciidiagrams.github.io/) | 来自 Chromium, Linux, LLVM, and TensorFlow，2156 条，特殊格式|

## 数据格式

每行一条 JSON：

```json
{
  "instruction": "Generate an ASCII flowchart from the following description. Output only the diagram.",
  "input": "Draw a flowchart for the metrics service startup process...",
  "output": "  startup\n     │\n     ├────────────┐\n     │            ▼\n..."
}
```

- **instruction** — 从 6 个模板轮询选取，含图表类型提示
- **input** — LLM 根据清洗后的 ASCII 图反写的自然语言描述，模拟用户请求
- **output** — ASCII 图本体

## 图表类型分布

| 类型 | 数量 |
|------|------|
| diagram (通用) | 1321 |
| table / boxed layout | 362 |
| geometry sketch | 194 |
| architecture diagram | 189 |
| tree diagram | 45 |
| flowchart | 26 |
| sequence diagram | 8 |
| ui layout | 2 |

## 数据处理流水线

- 规则提取输出
- LLM 清洗回退
- LLM 反写输入
- 指令装配
- 并发与断点续传

## 提示词

### instruction

```python
INSTRUCTIONS = [
    "Generate an ASCII diagram from the following description. Output only the diagram.",
    "Create an ASCII diagram based on the description below. Output only the diagram.",
    "Draw the described structure as an ASCII diagram. Output only the diagram.",
    "Generate an ASCII drawing from the following description. Output only the diagram.",
    "Create a readable ASCII diagram from the description below. Output only the diagram.",
    "Draw an ASCII diagram that matches the following description. Output only the diagram.",
]
```

### input

```python
PROMPT_INPUT_WRITER = """You are preparing training data for a model that learns:
natural language description -> ASCII diagram.

You will receive:
1. a sample name
2. a cleaned ASCII diagram

Your job is to write the kind of natural-language user request that would reasonably lead to that diagram.

Requirements:
- Return JSON only.
- Write in English.
- The request should sound like a normal user describing the desired diagram.
- Do not mention source code, comments, Chrome, Chromium, class headers, or that the text came from documentation unless the diagram itself requires those names.
- Preserve important labels that appear inside the diagram.
- Mention the diagram type when obvious, such as flowchart, tree, table, architecture diagram, UI layout, sequence diagram, state diagram, chart, or geometry sketch.
- Keep it concise but specific enough that the output shape is plausible.
- Do not ask for explanations, only the diagram itself.

Return this JSON schema:
{"task_type":"...", "input":"..."}
"""
```

### output

```python
PROMPT_OUTPUT_CLEANER = """You are cleaning training data for ASCII-diagram generation.

You will receive one raw sample that may contain:
- explanatory prose
- code comments
- ASCII diagram
- extra trailing notes

Extract only the ASCII diagram or layout that should be the model output.

Rules:
- Return JSON only.
- Keep the diagram text exactly as a diagram.
- Remove surrounding comment markers like //, /*, */, or leading prose lines when they are not part of the diagram.
- Preserve spacing and line breaks needed for the diagram.
- If the sample contains multiple diagram variants, keep the most substantial one.
- If there is no usable diagram, set usable to false.

Return this JSON schema:
{"usable": true, "output": "...", "reason": "..."}
"""
```

## 引用和致谢

```thank u
@inproceedings{hayatpur2024taking,
  author = {Hayatpur, Devamardeep and Hempel, Brian and Chen, K. and Duan, W. and Guo, Philip J. and Xia, Haijun},
  title = {Taking ASCII Drawings Seriously: How Programmers Diagram Code},
  booktitle = {Proceedings of the CHI Conference on Human Factors in Computing Systems},
  series = {CHI '24},
  year = {2024},
  location = {Honolulu, HI, USA},
  publisher = {Association for Computing Machinery},
  doi = {10.1145/3613904.3642683},
  url = {https://doi.org/10.1145/3613904.3642683}
}
```