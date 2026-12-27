// Writes docs/medical-sources.md from the rules in index.html. With --check, fails if the file is out of date.
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const from = html.indexOf("const ML='");
const rules = html.slice(from, html.indexOf('const CATEGORY_KEYS', from));
const { CLUSTERS } = vm.runInNewContext(`${rules}\n({ CLUSTERS });`);

const result = (c, f) => {
  if (f.er) return '911 screen';
  const score = c.base + f.bump;
  if (!f.bump) return 'No change';
  return score >= 3 ? 'Care today' : score === 2 ? 'See a doctor soon' : 'Self-care';
};
const link = (url) => `[${new URL(url).hostname.replace('www.', '')}](${url})`;
const row = (c, f) => `| ${f.q} | ${result(c, f)} | ${(f.src || []).map(link).join(', ')} | ${f.note || ''} |`;

let out = `# Where the questions come from

HomeTriage's questions are based on published US health guidance, checked on December 27, 2026. **No doctor or nurse has reviewed them.** The last column says where the guidance leaves something open and what the app does.

"What a yes does" is for a yes to that question alone. Answers add up, so several can lead to more urgent advice.

This file is made by \`node scripts/medical-sources.mjs\`. Change the rules in \`index.html\`, not here.
`;
for (const c of Object.values(CLUSTERS)) {
  out += `\n## ${c.label[0].toUpperCase()}${c.label.slice(1)}\n\n| Question | What a yes does | Source | Not settled by the source |\n| --- | --- | --- | --- |\n${c.follow.map((f) => row(c, f)).join('\n')}\n`;
}

const file = new URL('../docs/medical-sources.md', import.meta.url);
if (process.argv.includes('--check')) {
  if (readFileSync(file, 'utf8') !== out) {
    console.error('docs/medical-sources.md is out of date. Run: node scripts/medical-sources.mjs');
    process.exit(1);
  }
} else writeFileSync(file, out);
