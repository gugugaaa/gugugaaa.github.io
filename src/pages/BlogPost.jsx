import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkBreaks from 'remark-breaks';
import { getPost } from '../utils/posts';
import Sidebar from '../components/Sidebar';
import '../pages/Home.css';
import './BlogPost.css';

function BlogPost() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toc, setToc] = useState([]);

  useEffect(() => {
    async function loadPost() {
      const fetchedPost = await getPost(slug);
      if (fetchedPost) {
        // Extract headings for TOC
        const headings = [];
        const lines = fetchedPost.content.split('\n');
        lines.forEach(line => {
          const match = line.match(/^(#{1,3})\s+(.+)$/);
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
      setPost(fetchedPost);
      setLoading(false);
    }
    loadPost();
  }, [slug]);

  if (loading) {
    return (
      <div className="home-container">
        <Sidebar />
        <div className="home-content">
          <div className="blog-post-container" style={{ margin: 0, padding: 0 }}>
            <div className="blog-post-content">加载中...</div>
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="home-container">
        <Sidebar />
        <div className="home-content">
          <div className="blog-post-container" style={{ margin: 0, padding: 0 }}>
            <div className="blog-post-content">未找到文章。</div>
            <Link to="/blog" className="back-link">返回博客列表</Link>
          </div>
        </div>
      </div>
    );
  }

  const components = {
    h1: ({node, children, ...props}) => {
      const id = children?.toString().toLowerCase().replace(/\s+/g, '-') || '';
      return <h1 id={id} {...props}>{children}</h1>;
    },
    h2: ({node, children, ...props}) => {
      const id = children?.toString().toLowerCase().replace(/\s+/g, '-') || '';
      return <h2 id={id} {...props}>{children}</h2>;
    },
    h3: ({node, children, ...props}) => {
      const id = children?.toString().toLowerCase().replace(/\s+/g, '-') || '';
      return <h3 id={id} {...props}>{children}</h3>;
    }
  };

  return (
    <div className="home-container">
      <Sidebar>
        <nav className="sidebar-nav">
          <ul style={{ paddingLeft: 0, listStyle: 'none' }}>
            {toc.map((heading, i) => (
              <li key={i} style={{ paddingLeft: `${(heading.level - 1) * 15}px`, marginBottom: '8px' }}>
                <a href={`#${heading.id}`} style={{ fontSize: '0.95rem', color: 'var(--text-color)' }}>{heading.text}</a>
              </li>
            ))}
          </ul>
        </nav>
      </Sidebar>
      
      <div className="home-content">
        <div className="blog-post-container" style={{ margin: 0, padding: 0, maxWidth: '100%' }}>
          <div className="blog-post-content" style={{ padding: '20px' }}>
            <Link to="/blog" className="back-link">← 返回列表</Link>
            <h1 className="post-title">{post.title}</h1>
            {post.date && (
              <div className="post-date">
                {new Date(post.date).toLocaleDateString('zh-CN', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </div>
            )}
            {post.tags && post.tags.length > 0 && (
              <div className="post-tags" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
                {post.tags.map(tag => (
                  <span key={tag} className="post-tag" style={{ backgroundColor: '#e6f7ff', color: '#0066cc', padding: '4px 10px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 500 }}>
                    {tag}
                  </span>
                ))}
              </div>
            )}
            <div className="markdown-body">
              <ReactMarkdown remarkPlugins={[remarkBreaks]} components={components}>
                {post.content}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BlogPost;
