import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkBreaks from 'remark-breaks';
import { markdownRemarkPlugins, markdownRehypePlugins, MermaidBlock } from '../utils/markdownMermaid';

function getText(children) {
  let text = '';
  React.Children.forEach(children, child => {
    if (typeof child === 'string') text += child;
    else if (child?.props?.children) text += getText(child.props.children);
  });
  return text;
}

function heading(level) {
  return ({ children, ...props }) => {
    const Tag = `h${level}`;
    const id = getText(children).toLowerCase().replace(/\s+/g, '-') || '';
    return <Tag id={id} {...props}>{children}</Tag>;
  };
}

const baseComponents = {
  h1: heading(1), h2: heading(2), h3: heading(3),
  h4: heading(4), h5: heading(5), h6: heading(6),
  MermaidBlock,
};

function normalizeHtmlImages(markdown) {
  return markdown.replace(/<img\s+([^>]*?)\/?>/gi, (match, attrs) => {
    const src = attrs.match(/\bsrc=["']([^"']+)["']/i)?.[1];
    const alt = attrs.match(/\balt=["']([^"']*)["']/i)?.[1] || '';
    return src ? `![${alt}](${src})` : match;
  });
}

export default function MarkdownRenderer({ content, components = {} }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkBreaks, ...markdownRemarkPlugins]}
      rehypePlugins={markdownRehypePlugins}
      components={{ ...baseComponents, ...components }}
    >
      {normalizeHtmlImages(content)}
    </ReactMarkdown>
  );
}
