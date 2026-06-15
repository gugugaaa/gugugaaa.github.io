import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkBreaks from 'remark-breaks';
import Layout from '../components/Layout';
import { getProject } from '../utils/projects';
import { markdownRemarkPlugins, markdownRehypePlugins, MermaidBlock } from '../utils/markdownMermaid';
import './ProjectPost.css';

function isAbsoluteUrl(value) {
  return /^(https?:|data:|mailto:|#)/i.test(value || '');
}

function resolveRepoUrl(value, baseUrl) {
  if (!value || isAbsoluteUrl(value)) {
    return value;
  }

  if (!baseUrl) {
    return value;
  }

  return new URL(value.replace(/^\.\//, ''), baseUrl).href;
}

function ProjectLink({ label, href }) {
  const isKaggle = /kaggle/i.test(label || href || '');

  return (
    <a className={`project-link ${isKaggle ? 'project-link--kaggle' : 'project-link--github'}`} href={href} target="_blank" rel="noreferrer">
      {isKaggle ? (
        <span className="project-link__icon project-link__icon--kaggle" aria-hidden="true">K</span>
      ) : (
        <svg className="project-link__icon" aria-hidden="true" viewBox="0 0 19 19" focusable="false">
          <use href="/icons.svg#github-icon" />
        </svg>
      )}
      <span>{label}</span>
    </a>
  );
}

function ProjectPost() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toc, setToc] = useState([]);

  useEffect(() => {
    async function loadProject() {
      const fetchedProject = await getProject(slug);
      if (fetchedProject) {
        const headings = [];
        const lines = fetchedProject.content.split('\n');
        let inCodeBlock = false;
        lines.forEach(line => {
          if (line.trim().startsWith('```')) {
            inCodeBlock = !inCodeBlock;
            return;
          }
          if (inCodeBlock) return;
          const trimmedLine = line.trim();
          const match = trimmedLine.match(/^(#{1,6})\s+(.+)$/);
          if (match) {
            headings.push({
              level: match[1].length,
              text: match[2],
              id: match[2].toLowerCase().replace(/\s+/g, '-')
            });
          }
        });
        setToc(headings);
      }
      setProject(fetchedProject);
      setLoading(false);
    }

    loadProject();
  }, [slug]);

  if (loading) {
    return (
      <Layout>
        <div className="project-post-container">
          <div className="project-post-content">加载中...</div>
        </div>
      </Layout>
    );
  }

  if (!project) {
    return (
      <Layout>
        <div className="project-post-container">
          <div className="project-post-content">未找到项目。</div>
          <Link to="/projects" className="back-link">返回项目列表</Link>
        </div>
      </Layout>
    );
  }

  const getText = (children) => {
    let text = '';
    React.Children.forEach(children, child => {
      if (typeof child === 'string') {
        text += child;
      } else if (child && child.props && child.props.children) {
        text += getText(child.props.children);
      }
    });
    return text;
  };

  const headingId = (children) => getText(children).toLowerCase().replace(/\s+/g, '-') || '';

  const components = {
    img: ({ node, src, alt, ...props }) => (
      <img src={resolveRepoUrl(src, project.rawBaseUrl)} alt={alt || ''} {...props} />
    ),
    a: ({ node, href, children, ...props }) => (
      <a href={resolveRepoUrl(href, project.blobBaseUrl)} {...props}>
        {children}
      </a>
    ),
    h1: ({node, children, ...props}) => <h1 id={headingId(children)} {...props}>{children}</h1>,
    h2: ({node, children, ...props}) => <h2 id={headingId(children)} {...props}>{children}</h2>,
    h3: ({node, children, ...props}) => <h3 id={headingId(children)} {...props}>{children}</h3>,
    h4: ({node, children, ...props}) => <h4 id={headingId(children)} {...props}>{children}</h4>,
    h5: ({node, children, ...props}) => <h5 id={headingId(children)} {...props}>{children}</h5>,
    h6: ({node, children, ...props}) => <h6 id={headingId(children)} {...props}>{children}</h6>,
    MermaidBlock,
  };

  const sidebarContent = (
    <nav className="sidebar-nav">
      <ul style={{ paddingLeft: 0, listStyle: 'none' }}>
        {toc.map((heading, i) => (
          <li key={i} style={{ paddingLeft: `${(heading.level - 1) * 15}px`, marginBottom: '8px' }}>
            <a href={`#${heading.id}`} style={{ fontSize: '0.95rem', color: 'var(--text-color)' }}>{heading.text}</a>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <Layout sidebarContent={sidebarContent}>
      <div className="project-post-container">
        <div className="project-post-content">
          <Link to="/projects" className="back-link">← 返回项目列表</Link>
          <div className="project-post-header">
            <h1 className="project-post-title">{project.title}</h1>
            <ProjectLink label={project.linkLabel} href={project.linkUrl} />
          </div>
          <p className="project-post-desc">{project.description}</p>
          {project.topics.length > 0 && (
            <div className="project-post-tags">
              {project.topics.map(topic => (
                <span key={topic} className="project-tag">{topic}</span>
              ))}
            </div>
          )}
          <div className="markdown-body">
            <ReactMarkdown remarkPlugins={[remarkBreaks, ...markdownRemarkPlugins]} rehypePlugins={markdownRehypePlugins} components={components}>
              {project.content}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default ProjectPost;
