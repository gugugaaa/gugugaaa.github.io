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

function ProjectPost() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProject() {
      const fetchedProject = await getProject(slug);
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

  const components = {
    img: ({ node, src, alt, ...props }) => (
      <img src={resolveRepoUrl(src, project.rawBaseUrl)} alt={alt || ''} {...props} />
    ),
    a: ({ node, href, children, ...props }) => (
      <a href={resolveRepoUrl(href, project.blobBaseUrl)} {...props}>
        {children}
      </a>
    ),
    MermaidBlock,
  };

  return (
    <Layout>
      <div className="project-post-container">
        <div className="project-post-content">
          <Link to="/projects" className="back-link">← 返回项目列表</Link>
          <div className="project-post-header">
            <h1 className="project-post-title">{project.title}</h1>
            <a className="github-link" href={project.linkUrl}>{project.linkLabel}</a>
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
