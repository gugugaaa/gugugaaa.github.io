# gugugaaa.github.io

个人主页，基于 React + Vite 构建。

## 开发

```bash
npm install
npm run dev        # 启动开发服务器
```

## 构建

```bash
npm run build      # 常规构建（输出到 dist/）
npm run preview    # 预览构建结果
```

## 导出单文件

把整个网站打包成一个自包含的 HTML 文件，可以直接用浏览器打开，不需要服务器。

```bash
npm run export     # 输出到 dist/index.html
```

把 `dist/index.html` 发给对方，双击打开即可。所有 JS、CSS、文章内容都已内联。

> 已知局限：头像、Gallery 图片、GitHub/Kaggle 等外部链接在没有网络时会失效，这是预期行为。
