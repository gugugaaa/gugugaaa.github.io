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

function D2Block({ source }) {
  const [svg, setSvg] = React.useState('');
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    let active = true;
    let d2;

    async function render() {
      try {
        const { D2 } = await import('@d2lang/d2');
        if (!active) return;
        d2 = new D2();
        const result = await d2.compile(source);
        const output = await d2.render(result.diagram, {
          ...result.renderOptions,
          noXMLTag: true,
        });
        if (active) {
          setSvg(output);
          setError('');
        }
      } catch (renderError) {
        if (active) setError(renderError.message || String(renderError));
      }
    }

    render();
    return () => {
      active = false;
      d2?.dispose();
    };
  }, [source]);

  if (error) return <pre><code>{error}</code></pre>;
  return <div className="d2-diagram" dangerouslySetInnerHTML={{ __html: svg }} />;
}

function CodeBlock({ children, className, ...props }) {
  const language = className?.match(/language-(\w+)/)?.[1];
  if (language === 'd2' || language === 'd2lang') {
    return <D2Block source={String(children).replace(/\n$/, '')} />;
  }
  return <code className={className} {...props}>{children}</code>;
}

function MarkdownPre({ children, ...props }) {
  const child = React.Children.only(children);
  if (child?.type === D2Block) return child;
  return <pre {...props}>{children}</pre>;
}

const baseComponents = {
  h1: heading(1), h2: heading(2), h3: heading(3),
  h4: heading(4), h5: heading(5), h6: heading(6),
  MermaidBlock,
  code: CodeBlock,
  pre: MarkdownPre,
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
