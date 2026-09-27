import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const owner = process.env.GIST_OWNER || 'gugugaaa';
const postsDir = path.resolve('posts');
const statePath = path.resolve('.github/gist-sync-state.json');
const apiHeaders = { Accept: 'application/vnd.github+json', 'User-Agent': 'gugugaaa-gist-sync' };

async function github(url) {
  const response = await fetch(url, { headers: apiHeaders });
  if (!response.ok) throw new Error(`GitHub ${response.status}: ${url}`);
  return response.json();
}

async function getAllGists() {
  const result = [];
  for (let page = 1; ; page += 1) {
    const batch = await github(`https://api.github.com/users/${encodeURIComponent(owner)}/gists?per_page=100&page=${page}`);
    result.push(...batch);
    if (batch.length < 100) return result;
  }
}

async function getGist(id) {
  return github(`https://api.github.com/gists/${encodeURIComponent(id)}`);
}

async function readState() {
  if (!existsSync(statePath)) {
    const postNames = await readdir(postsDir).catch(() => []);
    const legacyIds = postNames.flatMap((name) => name.match(/^([0-9a-f]{32})_/i)?.[1] || []);
    return { seen: [...new Set(legacyIds.map((id) => id.toLowerCase()))] };
  }
  return JSON.parse(await readFile(statePath, 'utf8'));
}

async function tagsFor(content) {
  const models = ['Qwen/Qwen3.8-27B', 'Qwen/Qwen3.6-27B'];
  const prompt = `Choose 2 concise, specific topic tags for this note. Use 3 only when genuinely necessary. Avoid generic or promotional tags such as Note, Misc, Knowledge, AI, Technology, Tips, or Blog. Return ONLY a JSON array of 2 or 3 short English tags, with no markdown or explanation.\n\n${content.slice(0, 12000)}`;
  for (let i = 0; i < models.length; i += 1) {
    try {
      const response = await fetch('https://api.inference.wandb.ai/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.WANDB_API_KEY}`, 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(30_000),
        body: JSON.stringify({ model: models[i], reasoning_effort: 'none', temperature: 0.2, messages: [{ role: 'user', content: prompt }] }),
      });
      if (!response.ok) throw new Error(`Groq ${response.status}`);
      const text = (await response.json()).choices?.[0]?.message?.content?.trim();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed) || parsed.length < 2 || parsed.length > 3 || parsed.some((tag) => typeof tag !== 'string' || !tag.trim())) throw new Error('Invalid tags');
      return [...new Set(parsed.map((tag) => tag.trim()))].slice(0, 3);
    } catch (error) {
      console.warn(`Tag generation failed with ${models[i]}: ${error.message}`);
      if (i === 0) await new Promise((resolve) => setTimeout(resolve, 60_000));
    }
  }
  return null;
}

function yamlQuote(value) {
  return JSON.stringify(value);
}

async function main() {
  if (!process.env.WANDB_API_KEY) throw new Error('WANDB_API_KEY is not configured');
  await mkdir(postsDir, { recursive: true });
  const state = await readState();
  const seen = new Set(state.seen || []);
  const gists = await getAllGists();
  let created = 0;

  for (const gist of gists) {
    if (seen.has(gist.id)) continue;
    const detailedGist = await getGist(gist.id);
    const entries = Object.values(detailedGist.files || {});
    if (entries.length !== 1) { console.warn(`Skipping ${gist.id}: expected one file`); seen.add(gist.id); continue; }
    const file = entries[0];
    const baseName = path.basename(file.filename || 'gist');
    const title = baseName.replace(/\.md$/i, '');
    const content = file.content;
    if (!content || !title) { console.warn(`Skipping ${gist.id}: file content unavailable`); continue; }
    const tags = await tagsFor(content);
    if (!tags) { console.warn(`Leaving ${gist.id} unmarked for the next run`); continue; }
    const output = `---\ntitle: ${yamlQuote(title)}\ndate: ${new Date(detailedGist.created_at).toISOString()}\ntags:\n${tags.map((tag) => `  - ${yamlQuote(tag)}`).join('\n')}\n---\n\n${content.trim()}\n`;
    await writeFile(path.join(postsDir, `${gist.id}_${title}.md`), output, 'utf8');
    seen.add(gist.id);
    created += 1;
  }
  await writeFile(statePath, `${JSON.stringify({ seen: [...seen].sort() }, null, 2)}\n`, 'utf8');
  console.log(`Created ${created} post(s). Tracking ${seen.size} gist(s).`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
