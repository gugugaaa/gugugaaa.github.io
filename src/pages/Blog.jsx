import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPosts } from '../utils/posts';
import Layout from '../components/Layout';
import MarkdownRenderer from '../components/MarkdownRenderer';
import './Blog.css';

function mergeRanges(ranges) {
  return ranges
    .filter(range => Array.isArray(range) && range.length === 2)
    .map(([start, end]) => [start, end])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1])
    .reduce((merged, range) => {
      const last = merged[merged.length - 1];
      if (!last || range[0] > last[1] + 1) {
        merged.push([...range]);
        return merged;
      }

      last[1] = Math.max(last[1], range[1]);
      return merged;
    }, []);
}

function highlightRanges(text, ranges, prefix) {
  if (!text) return null;

  const mergedRanges = mergeRanges(ranges);
  if (mergedRanges.length === 0) {
    return text;
  }

  const pieces = [];
  let cursor = 0;

  mergedRanges.forEach(([start, end], index) => {
    if (start > cursor) {
      pieces.push(text.slice(cursor, start));
    }

    pieces.push(
      <mark key={`${prefix}-${index}`} className="blog-highlight">
        {text.slice(start, end + 1)}
      </mark>,
    );

    cursor = end + 1;
  });

  if (cursor < text.length) {
    pieces.push(text.slice(cursor));
  }

  return pieces;
}

function buildSnippet(content, ranges, windowSize = 120) {
  if (!content) {
    return { text: '', ranges: [], prefix: false, suffix: false };
  }

  const mergedRanges = mergeRanges(ranges);
  if (mergedRanges.length === 0) {
    const clippedText = content.slice(0, windowSize * 2);
    return {
      text: clippedText,
      ranges: [],
      prefix: false,
      suffix: content.length > clippedText.length,
    };
  }

  const [start, end] = mergedRanges[0];
  const snippetStart = Math.max(0, start - windowSize);
  const snippetEnd = Math.min(content.length, end + windowSize + 1);
  const snippetText = content.slice(snippetStart, snippetEnd);
  const snippetRanges = mergedRanges
    .map(([rangeStart, rangeEnd]) => [
      Math.max(rangeStart, snippetStart) - snippetStart,
      Math.min(rangeEnd, snippetEnd - 1) - snippetStart,
    ])
    .filter(([rangeStart, rangeEnd]) => rangeStart >= 0 && rangeEnd >= rangeStart);

  return {
    text: snippetText,
    ranges: snippetRanges,
    prefix: snippetStart > 0,
    suffix: snippetEnd < content.length,
  };
}

function isShortPost(content) {
  const nonEmptyLines = (content || '').split(/\r?\n/).filter(line => line.trim());
  return nonEmptyLines.length > 0 && nonEmptyLines.length <= 4;
}

function tokenizeQuery(query) {
  return query
    .toLowerCase()
    .split(/\s+/)
    .map(term => term.trim())
    .filter(Boolean);
}

function collectText(post) {
  return [post.title || '', post.content || '', ...(post.tags || [])].join('\n').toLowerCase();
}

function getMonthLabel(post) {
  const date = post.date ? new Date(post.date) : null;
  if (!date || Number.isNaN(date.getTime())) {
    return '其他';
  }

  return `${date.getFullYear()}年${date.getMonth() + 1}月`;
}

function groupPostsByMonth(posts) {
  return posts.reduce((acc, post) => {
    const monthLabel = getMonthLabel(post);
    if (!acc[monthLabel]) {
      acc[monthLabel] = [];
    }

    acc[monthLabel].push(post);
    return acc;
  }, {});
}

function findRanges(text, terms) {
  if (!text || terms.length === 0) return [];

  const lowerText = text.toLowerCase();
  const ranges = [];

  terms.forEach(term => {
    let startIndex = 0;
    while (startIndex < lowerText.length) {
      const index = lowerText.indexOf(term, startIndex);
      if (index === -1) break;
      ranges.push([index, index + term.length - 1]);
      startIndex = index + term.length;
    }
  });

  return ranges;
}

function Blog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function loadPosts() {
      const fetchedPosts = await getPosts();
      setPosts(fetchedPosts);
      setLoading(false);
    }
    loadPosts();
  }, []);

  const query = searchQuery.trim();
  const searchTerms = tokenizeQuery(query);

  if (loading) {
    return (
      <Layout>
        <div className="blog-container">
          <p className="blog-desc">加载中...</p>
        </div>
      </Layout>
    );
  }

  // Group posts by Year and Month
  const postsByDate = groupPostsByMonth(posts);

  const dateNavItems = Object.keys(postsByDate);

  const searchResults = searchTerms.length > 0
    ? posts
        .map(post => {
          const searchableText = collectText(post);
          const titleRanges = findRanges(post.title || '', searchTerms);
          const contentRanges = findRanges(post.content || '', searchTerms);
          const tagText = (post.tags || []).join(' ');
          const tagRanges = findRanges(tagText, searchTerms);
          const matched = searchTerms.every(term => searchableText.includes(term));

          if (!matched) {
            return null;
          }

          return {
            ...post,
            titleRanges,
            contentRanges,
            tagRanges,
            titleScore: titleRanges.length > 0 ? 2 : 0,
            contentScore: contentRanges.length > 0 ? 1 : 0,
          };
        })
        .filter(Boolean)
        .sort((a, b) => {
          if (b.titleScore !== a.titleScore) return b.titleScore - a.titleScore;
          if (b.contentScore !== a.contentScore) return b.contentScore - a.contentScore;
          return new Date(b.date || 0) - new Date(a.date || 0);
        })
    : [];

  const searchResultsByDate = query ? groupPostsByMonth(searchResults) : {};
  const searchDateNavItems = Object.keys(searchResultsByDate);

  const renderPostCard = (post, prefix, options = {}) => {
    const titleRanges = options.titleRanges || [];
    const snippet = options.snippet || null;
    const shortContent = isShortPost(post.content);
    const cardClassName = `post-card ${options.className || ''}`.trim();
    const cardContent = (
      <>
        <div className="post-card-meta">
          {shortContent ? (
            <Link to={`/blog/${post.slug}`} className="post-card-title-link">
              <h2 className="post-card-title">
                {highlightRanges(post.title, titleRanges, `${prefix}-title-${post.slug}`)}
              </h2>
            </Link>
          ) : (
            <h2 className="post-card-title">
              {highlightRanges(post.title, titleRanges, `${prefix}-title-${post.slug}`)}
            </h2>
          )}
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
        </div>
        <div className={`post-card-body ${shortContent ? 'post-card-body--markdown' : ''}`}>
          {shortContent ? (
            <MarkdownRenderer content={post.content} />
          ) : snippet && (
            <p className="post-card-snippet">
              {snippet.prefix ? '…' : ''}
              {highlightRanges(snippet.text, snippet.ranges, `${prefix}-snippet-${post.slug}`)}
              {snippet.suffix ? '…' : ''}
            </p>
          )}
        </div>
      </>
    );

    if (shortContent) {
      return <article key={post.slug} className={cardClassName}>{cardContent}</article>;
    }

    return <Link to={`/blog/${post.slug}`} key={post.slug} className={cardClassName}>{cardContent}</Link>;
  };

  const sidebarContent = query ? (
    searchDateNavItems.length > 0 ? (
      <nav className="sidebar-nav">
        <ul>
          {searchDateNavItems.map(date => (
            <li key={date}><a href={`#date-${date}`}>{date}</a></li>
          ))}
        </ul>
      </nav>
    ) : (
      <div className="sidebar-empty-note">没有匹配到可跳转的月份</div>
    )
  ) : (
    <nav className="sidebar-nav">
      <ul>
        {dateNavItems.map(date => (
          <li key={date}><a href={`#date-${date}`}>{date}</a></li>
        ))}
      </ul>
    </nav>
  );

  return (
    <Layout sidebarContent={sidebarContent}>
      <div className="blog-container">
        <div className="blog-hero" id="search-results">
          <label className="blog-search" htmlFor="blog-search-input">
            <span className="blog-search-label">🔍</span>
            <input
              id="blog-search-input"
              className="blog-search-input"
              type="search"
              value={searchQuery}
              onChange={event => setSearchQuery(event.target.value)}
              placeholder="搜索标题或内容"
            />
          </label>
        </div>

        {query ? (
          <section className="search-results-panel">
            <div className="search-results-header">
              <h2 className="search-results-title">搜索结果</h2>
              <div className="search-results-meta">
                找到 {searchResults.length} 篇文章
              </div>
            </div>

            {searchResults.length > 0 ? (
              <div className="posts-list search-results-list">
                {searchDateNavItems.map(dateStr => (
                  <div key={dateStr} id={`date-${dateStr}`} className="date-group">
                    <div className="date-group-title">{dateStr}</div>
                    <div className="date-group-posts">
                      {searchResultsByDate[dateStr].map(post => {
                        const titleRanges = post.titleRanges || [];
                        const contentRanges = post.contentRanges || [];
                        const snippet = buildSnippet(post.content, contentRanges);

                        return renderPostCard(post, 'search', {
                          titleRanges,
                          snippet,
                          className: 'post-card--search',
                        });
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="search-empty-state">
                <p>没有找到匹配的文章。</p>
                <button type="button" className="search-clear-button" onClick={() => setSearchQuery('')}>
                  清空搜索
                </button>
              </div>
            )}
          </section>
        ) : (
          <section id="search-archive" className="posts-list">
            {dateNavItems.map(dateStr => (
              <div key={dateStr} id={`date-${dateStr}`} className="date-group">
                <div className="date-group-title">{dateStr}</div>
                <div className="date-group-posts">
                  {postsByDate[dateStr].map(post => renderPostCard(post, 'archive'))}
                </div>
              </div>
            ))}
          </section>
        )}
      </div>
    </Layout>
  );
}

export default Blog;
