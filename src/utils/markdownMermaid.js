import { rehypeMermaid, MermaidBlock } from 'react-markdown-mermaid';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';

export const markdownRemarkPlugins = [remarkGfm];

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

export const markdownRehypePlugins = [rehypeHighlight, ...markdownMermaidPlugins];

export { MermaidBlock };