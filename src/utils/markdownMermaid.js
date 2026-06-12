import { rehypeMermaid, MermaidBlock } from 'react-markdown-mermaid';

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

export { MermaidBlock };