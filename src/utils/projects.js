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

function isAbsoluteUrl(value) {
  return /^(https?:|data:|mailto:|#)/i.test(value || '');
}

let cachedProjects = null;

function parseProjectList(listContent) {
  const groups = [];
  let currentGroup = null;
  let currentProject = null;
  let fieldIndex = 0;

  for (const line of listContent.split('\n')) {
    if (!line.trim()) continue;

    const match = line.match(/^(\s*)-\s+(.*)$/);
    if (!match) continue;

    const indent = match[1].length;
    const content = match[2].trim();

    if (indent === 0) {
      currentGroup = {
        key: content.toLowerCase(),
        label: content,
        projects: [],
      };
      groups.push(currentGroup);
      currentProject = null;
      fieldIndex = 0;
      continue;
    }

    if (indent === 2 && currentGroup) {
      currentProject = {
        slug: content.toLowerCase(),
        groupKey: currentGroup.key,
        groupLabel: currentGroup.label,
        groupOrder: groups.length - 1,
        itemOrder: currentGroup.projects.length,
        description: '',
        topics: [],
        language: '',
      };
      currentGroup.projects.push(currentProject);
      fieldIndex = 0;
      continue;
    }

    if (!currentProject) continue;

    if (fieldIndex === 0) currentProject.description = content;
    else if (fieldIndex === 1) currentProject.topics = content.split(',').map(t => t.trim()).filter(Boolean);
    else if (fieldIndex === 2) currentProject.language = content;

    fieldIndex++;
  }

  return groups;
}

export async function getProjects() {
  if (cachedProjects) {
    return cachedProjects;
  }

  const projectsMeta = {};
  const projectGroups = [];
  
  // Find list.md ignoring case
  const listKey = Object.keys(readmeModules).find(k => k.toLowerCase().endsWith('/list.md'));
  
  if (listKey) {
    const listLoader = readmeModules[listKey];
    const listContent = await listLoader();

    for (const group of parseProjectList(listContent)) {
      projectGroups.push(group);
      for (const project of group.projects) {
        projectsMeta[project.slug] = {
          description: project.description,
          topics: project.topics,
          language: project.language,
          groupKey: group.key,
          groupLabel: group.label,
          groupOrder: project.groupOrder,
          itemOrder: project.itemOrder,
        };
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
      categoryKey: meta.groupKey || '',
      categoryLabel: meta.groupLabel || '',
      categoryOrder: meta.groupOrder ?? Number.MAX_SAFE_INTEGER,
      projectOrder: meta.itemOrder ?? Number.MAX_SAFE_INTEGER,
    });
  }

  projects.sort((a, b) => {
    if (a.categoryOrder !== b.categoryOrder) return a.categoryOrder - b.categoryOrder;
    if (a.projectOrder !== b.projectOrder) return a.projectOrder - b.projectOrder;
    return a.title.localeCompare(b.title);
  });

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
  const isDataset = project.categoryKey === '数据集';
  const defaultLinkUrl = isDataset
    ? `https://www.kaggle.com/datasets/codingbearhsun/${repo}`
    : `https://github.com/gugugaaa/${repo}`;
  const defaultLinkLabel = isDataset ? 'Kaggle' : 'GitHub';
  const defaultRawBaseUrl = isDataset
    ? ''
    : `https://raw.githubusercontent.com/gugugaaa/${repo}/${branch}/`;
  const defaultBlobBaseUrl = isDataset
    ? ''
    : `https://github.com/gugugaaa/${repo}/blob/${branch}/`;
  const linkUrl = attributes.linkUrl || defaultLinkUrl;
  const linkLabel = attributes.linkLabel || defaultLinkLabel;
  const rawBaseUrl = attributes.rawBaseUrl || defaultRawBaseUrl;
  const blobBaseUrl = attributes.blobBaseUrl || defaultBlobBaseUrl;

  return {
    ...project,
    ...attributes,
    content: normalizeReadmeMarkdown(body),
    linkUrl,
    linkLabel,
    githubUrl: linkUrl,
    rawBaseUrl: !rawBaseUrl || isAbsoluteUrl(rawBaseUrl) ? rawBaseUrl : `${rawBaseUrl}/`,
    blobBaseUrl: !blobBaseUrl || isAbsoluteUrl(blobBaseUrl) ? blobBaseUrl : `${blobBaseUrl}/`,
  };
}
