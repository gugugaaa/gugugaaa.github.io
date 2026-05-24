import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPosts } from '../utils/posts';
import Sidebar from '../components/Sidebar';
import '../pages/Home.css';
import './Blog.css';

function Blog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPosts() {
      const fetchedPosts = await getPosts();
      setPosts(fetchedPosts);
      setLoading(false);
    }
    loadPosts();
  }, []);

  if (loading) {
    return (
      <div className="home-container">
        <Sidebar />
        <div className="home-content">
          <div className="blog-container" style={{ margin: 0, padding: 0 }}>
            <h1 className="blog-title">全部文章</h1>
            <p className="blog-desc">加载中...</p>
          </div>
        </div>
      </div>
    );
  }

  // Group posts by Year and Month
  const postsByDate = posts.reduce((acc, post) => {
    const d = post.date ? new Date(post.date) : null;
    const dateStr = d ? `${d.getFullYear()}年${d.getMonth() + 1}月` : '其他';
    if (!acc[dateStr]) acc[dateStr] = [];
    acc[dateStr].push(post);
    return acc;
  }, {});

  const dateNavItems = Object.keys(postsByDate);

  return (
    <div className="home-container">
      <Sidebar>
        <nav className="sidebar-nav">
          <ul>
            {dateNavItems.map(date => (
              <li key={date}><a href={`#date-${date}`}>{date}</a></li>
            ))}
          </ul>
        </nav>
      </Sidebar>
      
      <div className="home-content">
        <div className="blog-container" style={{ margin: 0, padding: 0, maxWidth: '100%' }}>
          <h1 className="blog-title">全部文章</h1>
          <div className="posts-list">
            {dateNavItems.map(dateStr => (
              <div key={dateStr} id={`date-${dateStr}`} className="date-group" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {postsByDate[dateStr].map(post => (
                  <Link to={`/blog/${post.slug}`} key={post.slug} className="post-card">
                    <h2 className="post-card-title">{post.title}</h2>
                    {post.date && (
                      <div className="post-card-date">
                        {new Date(post.date).toLocaleDateString('zh-CN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </div>
                    )}
                    {post.tags && post.tags.length > 0 && (
                      <div className="post-card-tags">
                        {post.tags.map(tag => <span key={tag} className="post-tag">{tag}</span>)}
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Blog;
