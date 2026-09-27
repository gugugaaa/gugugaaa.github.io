import { createHash } from 'node:crypto';
import { access, mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { D2 } from '@d2lang/d2';

const postsDir = path.resolve('posts');
const outputDir = path.resolve('public/generated/d2');
const d2BlockPattern = /```(?:d2|d2lang)\s*\r?\n([\s\S]*?)\r?\n```|<!-- d2-source\r?\n([\s\S]*?)\r?\n-->\r?\n!\[D2 diagram\]\(\/generated\/d2\/([a-f0-9]+)\.svg\)/gi;

function diagramId(source) {
  return createHash('sha256').update(source).digest('hex').slice(0, 16);
}

async function renderDiagram(source) {
  const d2 = new D2();
  try {
    const result = await d2.compile(source);
    return await d2.render(result.diagram, {
      ...result.renderOptions,
      noXMLTag: true,
    });
  } finally {
    d2.dispose();
  }
}

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  await mkdir(outputDir, { recursive: true });
  const postNames = (await readdir(postsDir)).filter(name => name.endsWith('.md'));
  let rendered = 0;
  let reused = 0;
  const usedIds = new Set();

  for (const postName of postNames) {
    const postPath = path.join(postsDir, postName);
    const original = await readFile(postPath, 'utf8');
    const matches = [...original.matchAll(d2BlockPattern)];
    if (matches.length === 0) continue;

    let content = original;
    for (const match of matches) {
      const source = (match[1] || match[2]).trim();
      const id = diagramId(source);
      const fileName = `${id}.svg`;
      const svgPath = path.join(outputDir, fileName);
      const existingId = match[3] || '';

      usedIds.add(id);
      if (existingId === id && await fileExists(svgPath)) {
        reused += 1;
        continue;
      }

      const svg = await renderDiagram(source);
      await writeFile(svgPath, `${svg}\n`, 'utf8');

      const replacement = [
        '<!-- d2-source',
        source,
        '-->',
        `![D2 diagram](/generated/d2/${fileName})`,
      ].join('\n');
      content = content.replace(match[0], replacement);
      rendered += 1;
    }

    if (content !== original) {
      await writeFile(postPath, content, 'utf8');
    }
  }

  const generatedNames = await readdir(outputDir);
  let removed = 0;
  for (const generatedName of generatedNames) {
    if (!generatedName.endsWith('.svg')) continue;
    const id = generatedName.slice(0, -4);
    if (!usedIds.has(id)) {
      await unlink(path.join(outputDir, generatedName));
      removed += 1;
    }
  }

  console.log(`Rendered ${rendered} D2 diagram(s), reused ${reused}, removed ${removed} orphan(s).`);
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});