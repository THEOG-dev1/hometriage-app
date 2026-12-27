// Writes docs/medical-sources.md from the rules in index.html. With --check, fails if the file is out of date.
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const from = html.indexOf("const ML='");
const rules = html.slice(from, html.indexOf('const CATEGORY_KEYS', from));
const people = html.slice(html.indexOf("const FEVER='"), html.indexOf('for(const g of Object.values(WHO))'));
const { CLUSTERS, WHO, WATCH } = vm.runInNewContext(`${rules}\n${people}\n({ CLUSTERS, WHO, WATCH });`);
const NAMES = {
  newborn: 'Baby under 3 months',
  infant: 'Baby or toddler, 3 months to 2 years',
  child: 'Child, 2 to 17',
  older: 'Adult 65 or older',
  pregnant: 'Pregnant, or was in the last year',
};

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
const table = (c, questions) => `| Question | What a yes does | Source | Not settled by the source |\n| --- | --- | --- | --- |\n${questions.map((f) => row(c, f)).join('\n')}\n`;
out += '\n# Extra questions, by who it is for\n\nThese are asked first. Guidance from the American Academy of Pediatrics (healthychildren.org) is used along with US government sources.\n';
for (const [key, name] of Object.entries(NAMES)) {
  out += `\n## ${name}\n\n${table({ base: WHO[key].base || 1 }, WHO[key].ask)}`;
}
out += '\n# Questions by problem\n';
for (const c of Object.values(CLUSTERS)) {
  out += `\n## ${c.label[0].toUpperCase()}${c.label.slice(1)}\n\n${table(c, c.follow)}`;
}
out += '\n# What to watch for\n\nEach result ends with these signs. The app also suggests checking again after 12 or 24 hours, which is its own choice, not from a source.\n';
for (const [key, w] of Object.entries(WATCH)) {
  const { label } = CLUSTERS[key];
  out += `\n**${label[0].toUpperCase()}${label.slice(1)}** (${w.src.map(link).join(', ')})\n\n${w.en.map((x) => `- ${x}`).join('\n')}\n`;
}

out += `
# Words that open the 911 screen

The app also checks what people type for emergency warning signs. The list follows MedlinePlus: [recognizing medical emergencies](https://medlineplus.gov/ency/article/001927.htm) and [when to use the emergency room](https://medlineplus.gov/ency/patientinstructions/000593.htm). The exact phrases are the app's own. Gunshot and stab wounds and cut-off fingers are not named there. The app counts them as a "deep or large wound". Swallowed batteries and magnets come from MedlinePlus on [swallowed objects](https://medlineplus.gov/ency/article/000036.htm), which says to contact a health care provider or call 911 if a child may have swallowed something. The app shows the 911 screen at any age.
`;

const file = new URL('../docs/medical-sources.md', import.meta.url);
if (process.argv.includes('--check')) {
  if (readFileSync(file, 'utf8') !== out) {
    console.error('docs/medical-sources.md is out of date. Run: node scripts/medical-sources.mjs');
    process.exit(1);
  }
} else writeFileSync(file, out);
