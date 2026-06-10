import fm from 'front-matter';

export const projectIndex = [
  {
    slug: 'dian_sai',
    repo: 'dian_sai',
    branch: 'main',
    title: 'dian_sai',
    description: '2025年全国大学生电子设计竞赛（C题：形状识别）',
    language: 'Python',
    date: '2025-08-30T01:48:58Z',
    topics: ['nuedc', 'opencv-python', 'overlap', 'shape-detection'],
  },
  {
    slug: 'riscv_cpu',
    repo: 'riscv_cpu',
    branch: 'master',
    title: 'riscv_cpu',
    description: '合工大23级，硬件综合设计课设，RV32I多周期流水线',
    language: 'Verilog',
    date: '2026-01-16T13:16:34Z',
    topics: [],
  },
  {
    slug: 'pii-before-imgbb',
    repo: 'pii-before-imgbb',
    branch: 'master',
    title: 'pii-before-imgbb',
    description: 'pwsh tool: blur face and PII before upload to imgbb',
    language: 'PowerShell',
    date: '2026-06-10T07:10:55Z',
    topics: ['imgbb', 'pii-masking', 'powershell', 'privacy', 'yolo26'],
  },
  {
    slug: 'Trash-can-Can',
    repo: 'Trash-can-Can',
    branch: 'main',
    title: 'Trash-can-Can',
    description: 'Object detection partition of waste recognize and recycle',
    language: 'Python',
    date: '2025-02-25T14:44:54Z',
    topics: [],
  },
  {
    slug: 'hide_and_circ',
    repo: 'hide_and_circ',
    branch: 'main',
    title: 'hide_and_circ',
    description: '从多个重叠的圆形中猜测真实轮廓',
    language: 'Python',
    date: '2026-06-10T07:16:28Z',
    topics: ['circle', 'computer-vision', 'image-segmentation'],
  },
  {
    slug: 'math_campus',
    repo: 'math_campus',
    branch: 'main',
    title: 'math_campus',
    description: "2025 HFUT Math Model comp | 数学建模校赛B题 | shenzhen's ebike control ",
    language: 'Python',
    date: '2025-10-23T15:30:50Z',
    topics: [],
  },
  {
    slug: 'study-opencv',
    repo: 'study-opencv',
    branch: 'master',
    title: 'study-opencv',
    description: '10天回忆opencv操作，以供离线编程',
    language: 'Python',
    date: '2026-05-19T04:55:49Z',
    topics: ['opencv-python', 'study-guide'],
  },
];

const readmeModules = import.meta.glob('../../project-readmes/*.md', { query: '?raw', import: 'default' });

function getReadmeLoader(slug) {
  return readmeModules[`../../project-readmes/${slug}.md`];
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

export async function getProjects() {
  return projectIndex;
}

export async function getProject(slug) {
  const project = projectIndex.find(item => item.slug === slug);
  const loader = getReadmeLoader(slug);

  if (!project || !loader) {
    return null;
  }

  const markdown = await loader();
  const { attributes, body } = fm(markdown);

  return {
    ...project,
    ...attributes,
    content: normalizeReadmeMarkdown(body),
    githubUrl: `https://github.com/gugugaaa/${project.repo}`,
    rawBaseUrl: `https://raw.githubusercontent.com/gugugaaa/${project.repo}/${project.branch}/`,
    blobBaseUrl: `https://github.com/gugugaaa/${project.repo}/blob/${project.branch}/`,
  };
}
