import fm from 'front-matter';

const readmeModules = import.meta.glob('../../project-readmes/*.md', { query: '?raw', import: 'default' });

function getReadmeLoader(slug) {
  // Support case-insensitive lookup
  const key = Object.keys(readmeModules).find(k => k.toLowerCase() === `../../project-readmes/${slug.toLowerCase()}.md`);
  return key ? readmeModules[key] : null;
}

function normalizeReadmeMarkdown(markdown) {
  return markdown.replace(/<img\s+([^>]*?)\/?>/gi, (match, attrs) => {
    const src = attrs.match(/\bsrc=["']([^"']+)["']/i)?.[1];
    const alt = attrs.match(/\balt=["']([^"']*)["']/i)?.[1] || '';

    if (!src) {
      return match;
    }

    return `![${alt}](${src})`;
  });
}

let cachedProjects = null;

export async function getProjects() {
  if (cachedProjects) {
    return cachedProjects;
  }

  const projectsMeta = {};
  
  // Find list.md ignoring case
  const listKey = Object.keys(readmeModules).find(k => k.toLowerCase().endsWith('/list.md'));
  
  if (listKey) {
    const listLoader = readmeModules[listKey];
    const listContent = await listLoader();
    
    let currentSlug = null;
    let fieldIndex = 0;

    const lines = listContent.split('\n');
    for (const line of lines) {
      if (!line.trim()) continue;
      
      // Match hyphen and space. e.g. "- study-opencv" or "  - 教程..."
      const match = line.match(/^(\s*)-\s+(.*)/);
      if (match) {
        const indent = match[1];
        const content = match[2].trim();
        
        if (indent.length === 0) {
          // Top level: slug
          currentSlug = content.toLowerCase();
          projectsMeta[currentSlug] = { description: '', topics: [], language: '' };
          fieldIndex = 0;
        } else if (currentSlug) {
          // Indented fields
          if (fieldIndex === 0) projectsMeta[currentSlug].description = content;
          else if (fieldIndex === 1) projectsMeta[currentSlug].topics = content.split(',').map(t => t.trim()).filter(Boolean);
          else if (fieldIndex === 2) projectsMeta[currentSlug].language = content;
          fieldIndex++;
        }
      }
    }
  }

  const projects = [];

  for (const path of Object.keys(readmeModules)) {
    const filename = path.split('/').pop();
    if (filename.toLowerCase() === 'list.md') continue;
    
    const originalSlug = filename.replace(/\.md$/, '');
    const slug = originalSlug.toLowerCase();
    const meta = projectsMeta[slug] || {};
    
    projects.push({
      slug: slug,
      repo: originalSlug, // Default repo matches original slug case
      branch: 'main',     // Default branch
      title: originalSlug,
      description: meta.description || '',
      language: meta.language || '',
      date: new Date().toISOString(), // Fallback date
      topics: meta.topics || [],
    });
  }

  cachedProjects = projects;
  return projects;
}

export async function getProject(slug) {
  const projects = await getProjects();
  const project = projects.find(item => item.slug === slug.toLowerCase());
  const loader = getReadmeLoader(slug);

  if (!project || !loader) {
    return null;
  }

  const markdown = await loader();
  const { attributes, body } = fm(markdown);

  // Allow front-matter in markdown to override defaults
  const branch = attributes.branch || project.branch;
  const repo = attributes.repo || project.repo;

  return {
    ...project,
    ...attributes,
    content: normalizeReadmeMarkdown(body),
    githubUrl: `https://github.com/gugugaaa/${repo}`,
    rawBaseUrl: `https://raw.githubusercontent.com/gugugaaa/${repo}/${branch}/`,
    blobBaseUrl: `https://github.com/gugugaaa/${repo}/blob/${branch}/`,
  };
}

