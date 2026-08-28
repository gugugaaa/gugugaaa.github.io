import { rehypeMermaid, MermaidBlock } from 'react-markdown-mermaid';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeHighlight from 'rehype-highlight';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

// Keep both inline ($...$) and display ($$...$$) math enabled. remark-math
// only treats paired delimiters as math, so standalone currency and shell
// variables such as `10$` or `${HOME}` remain ordinary Markdown text.
export const markdownRemarkPlugins = [remarkGfm, [remarkMath, { singleDollarTextMath: true }]];

export const markdownMermaidPlugins = [
  [
    rehypeMermaid,
    {
      mermaidConfig: {
        theme: 'default',
        flowchart: { useMaxWidth: true },
      },
    },
  ],
];

export const markdownRehypePlugins = [rehypeHighlight, rehypeKatex, ...markdownMermaidPlugins];

export { MermaidBlock };
