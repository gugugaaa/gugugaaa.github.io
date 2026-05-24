import fm from 'front-matter';

export async function getPosts() {
  const mdModules = import.meta.glob('../../posts/*.md', { query: '?raw', import: 'default' });
  const posts = [];

  for (const path in mdModules) {
    const markdown = await mdModules[path]();
    const { attributes, body } = fm(markdown);
    
    // Extract file name or slug
    const slug = path.split('/').pop().replace('.md', '');
    
    posts.push({
      slug,
      title: attributes.title || slug,
      date: attributes.date ? new Date(attributes.date).toISOString() : '',
      tags: attributes.tags || [],
      content: body
    });
  }

  // Sort by date descending
  return posts.sort((a, b) => new Date(b.date) - new Date(a.date));
}

export async function getPost(slug) {
  const mdModules = import.meta.glob('../../posts/*.md', { query: '?raw', import: 'default' });
  
  for (const path in mdModules) {
    if (path.endsWith(`/${slug}.md`)) {
      const markdown = await mdModules[path]();
      const { attributes, body } = fm(markdown);
      return {
        slug,
        title: attributes.title || slug,
        date: attributes.date ? new Date(attributes.date).toISOString() : '',
        tags: attributes.tags || [],
        content: body
      };
    }
  }
  return null;
}
