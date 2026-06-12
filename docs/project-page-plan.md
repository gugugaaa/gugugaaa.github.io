# 项目展示页检查与改造计划

## 1. 当前现状

我检查了项目展示页相关代码，没有去读取 `project-readmes/` 里的 Markdown 内容，只看了索引逻辑、页面逻辑和 Action。

当前项目页的数据流是：

1. `src/utils/projects.js` 里手写了一份 `projectIndex`。
2. 项目列表页直接读取这份手写数组。
3. 项目详情页按 `slug` 去匹配 `project-readmes/<slug>.md`，再把正文渲染出来。
4. GitHub Pages 的 Action 目前只做 `npm ci` + `npm run build` + deploy，没有生成项目索引的步骤。

也就是说，现状不是“像 gist 那样在 Action 里自动构建索引”，而是：

- README 文件是构建时被 Vite 打包进去；
- 项目元信息是前端源码里人工维护；
- Action 只是部署，没有参与项目索引生成。

## 2. 当前逻辑里的问题

### 2.1 项目可见性依赖手写数组

现在只有 `projectIndex` 里列出来的项目才会出现在网页上。  
即使 `project-readmes/` 里已经有对应的 `*.md`，只要没写进 `projectIndex`，页面也不会展示。

### 2.2 README 和元信息来源是分裂的

详情正文来自 `project-readmes/<slug>.md`，但标题、描述、语言、topics、分支这些字段来自 `projectIndex`。  
这意味着新增项目时要维护两处内容，后面很容易漏。

### 2.3 README 文件名大小写已经出现不一致

你说希望命名规则统一成 `<全小写仓库名>.md`，这个方向是对的。  
我现在看到实际文件里已经同时存在：

- `Trash-can-Can.md`
- `trashcan_ui.md`
- `dian_sai.md`

而代码里 `slug` 也有大小写混用。继续这样下去，构建时自动匹配会不稳定，尤其在大小写敏感环境里更容易出问题。

### 2.4 缺失 meta 时没有兜底输入口

你已经明确提到一个实际约束：README 里不一定有 `topics` 等 front matter。  
当前实现没有单独的“补充元信息清单”，所以这部分只能继续硬编码在前端。

### 2.5 Action 里还没有“生成产物”的边界

如果要把索引生成交给 Action，最好把项目索引当成一个构建产物，例如：

- `public/projects-index.json`
- 或 `src/generated/projects-index.json`

现在仓库里还没有这条链路。

## 3. 我对目标的理解

你想要的是下面这套行为：

1. 项目正文来源仍然是 `project-readmes/*.md`。
2. README 文件名统一为 `<repo-name-lowercase>.md`。
3. 额外准备一份简单清单文件，补充 `topics`、`language`、`branch`、`description` 之类 README 里不一定有的字段。
4. 构建时自动扫描 `project-readmes/`，把所有 README 都纳入项目列表。
5. 如果清单里有对应条目，就把清单里的 meta 合并进去。
6. 如果清单里没有对应条目，该项目也照样展示，只是缺失字段留空或给默认值。
7. 整个索引生成放进 GitHub Action，而不是继续靠前端源码手写数组。

这个目标是合理的，而且比当前实现稳。

## 4. 建议的改造方案

### 4.1 引入单独的项目清单文件

建议新增一个清单文件，单独维护补充元信息。格式上我建议优先选 JSON，原因是最稳、最容易在构建脚本里校验。

建议位置：

- `project-readmes/projects-meta.json`

建议结构：

```json
{
  "dian_sai": {
    "title": "dian_sai",
    "repo": "dian_sai",
    "branch": "main",
    "description": "2025年全国大学生电子设计竞赛（C题：形状识别）",
    "language": "Python",
    "topics": ["nuedc", "opencv-python"]
  }
}
```

如果你强烈偏向“更像清单”的手写体验，也可以改成 `yaml` 或 `jsonl`，但从当前仓库的技术面看，JSON 成本最低。

### 4.2 构建脚本扫描 `project-readmes/*.md`

新增一个构建脚本，职责只做这几件事：

1. 扫描 `project-readmes/*.md`
2. 从文件名推导 `slug`
3. 读取清单文件并按 `slug` 合并元信息
4. 检查是否缺少必要字段，必要时填默认值
5. 输出统一索引 JSON

建议输出：

- `public/projects-index.json`

这样前端可以直接 `fetch('/projects-index.json')`，部署后结构也清楚。

### 4.3 README 正文继续保持按需加载

正文部分不需要预先塞进索引 JSON。  
更合适的是：

- 列表页只读取 `projects-index.json`
- 详情页仍然根据 `slug` 去加载对应 Markdown

这样索引文件不会太大，项目列表页加载也更干净。

### 4.4 清单和 README 取并集，不取交集

你说“清单可能和现有 readme 相交，在构建的时候能用上的就加上我清单里写好的，不能用上的就空着但是还是在网页上展示”，这里我建议明确成：

- 展示集合以 `project-readmes/*.md` 为准；
- 清单只是补充器，不是白名单；
- 清单里有但 README 不存在的项，不展示，最多构建时给 warning；
- README 存在但清单没有的项，照样展示，字段留空。

这比“求交集”更符合你现在的需求，也更不容易漏项目。

### 4.5 统一 slug 规范

建议把下面几项统一成一个规则：

- README 文件名
- 页面路由 slug
- 清单 key
- 默认 repo 名

规则建议就是你提的这条：

- 全小写
- 与仓库名一致
- 文件名为 `<repo>.md`

如果仓库真实名字有大写，页面层也最好统一映射为小写 slug，repo 名单独存字段，不要混在 slug 里。

## 5. Action 里的落地方式

当前 `.github/workflows/deploy.yml` 只有打包和部署。  
改造后建议变成：

1. 安装依赖
2. 先运行“生成项目索引”的脚本
3. 再执行前端构建
4. 最后部署

也就是在 `Build` 前加一步，例如逻辑上变成：

```yaml
- name: Generate project index
  run: npm run build:projects

- name: Build
  run: npm run build
```

## 6. 前端侧需要同步调整的点

### 6.1 `src/utils/projects.js`

这文件现在最大的问题是既管“索引”，又管“README 读取”。  
改造后建议拆成：

- 读取 `projects-index.json`
- 根据 `slug` 读取对应 Markdown
- 合并 front matter 和索引数据

然后删除源码里的手写 `projectIndex`。

### 6.2 `Projects.jsx`

列表页改为读取构建产物，不再依赖源码常量。  
同时要对空字段做容错：

- `language` 为空时不显示
- `topics` 为空时不显示
- `description` 为空时给一句简单占位，或者直接留空

### 6.3 `ProjectPost.jsx`

详情页保持现有思路基本就行，但要接受这几种情况：

- 有 README，没 meta
- 有 README，也有 meta
- 有 README，但 branch 缺失

其中 `branch` 如果缺失，建议默认 `main`，必要时允许清单覆盖成 `master`。

## 7. 我建议的实施顺序

### 第一阶段：把链路理顺

1. 新增 `projects-meta.json`
2. 新增项目索引生成脚本
3. 让脚本输出 `public/projects-index.json`
4. 本地构建验证产物正确

### 第二阶段：替换前端读取方式

1. 移除 `projectIndex` 手写数组
2. 列表页改读 `projects-index.json`
3. 详情页从索引里拿 meta，再读 Markdown 正文
4. 补齐空字段容错

### 第三阶段：接入 Action

1. 把生成脚本接到 workflow
2. 确保 Pages 部署时总是先生成索引
3. 对“清单里有、README 没有”的情况输出 warning，不让构建失败

### 第四阶段：整理数据规范

1. 把 `project-readmes` 文件名统一成小写仓库名
2. 把历史大小写混用的 `slug` 收敛掉
3. 视情况补一小段维护说明，避免以后再回到手写数组

## 8. 风险和注意点

### 8.1 大小写迁移要一次做干净

`Trash-can-Can.md` 这种名字如果后面改成小写，需要同时检查：

- 路由 slug
- 清单 key
- repo 链接字段
- 旧链接是否需要兼容

### 8.2 不建议把 GitHub API 拉进来

你现在的需求其实不需要在线请求 GitHub API。  
本地清单 + 本地 README + Action 构建已经足够，结构更稳，也不会引入 token、速率限制和构建波动。

### 8.3 不建议继续把项目索引写死在前端源码里

只要你还要继续新增 README，这部分迟早会继续漂移。  
索引生成应该前移到构建阶段，而不是留在页面代码里。

## 9. 这次对话后我建议直接做的事

如果按最稳的路线，下一步我会这样改：

1. 新增 `project-readmes/projects-meta.json`
2. 新增一个生成 `public/projects-index.json` 的脚本
3. 修改 `package.json` 和 GitHub Action，让部署前先生成索引
4. 改 `src/utils/projects.js` 和项目页，让它们改读索引产物

这套改完以后，你以后新增项目的最低维护成本会变成：

1. 丢一个 `project-readmes/<repo>.md`
2. 如果需要额外 meta，就在 `projects-meta.json` 里补一条
3. push 到 `main`
4. Action 自动构建并发布

## 10. 本次结论

结论很明确：

- 现在项目页不是 Action 构建索引；
- 现在是前端源码手写项目索引；
- 你的目标更适合改成“README 自动发现 + 清单补 meta + Action 生成索引 + 前端读取产物”；
- 而且不需要读取 README 正文去做分析，也能完成这次方案设计。
