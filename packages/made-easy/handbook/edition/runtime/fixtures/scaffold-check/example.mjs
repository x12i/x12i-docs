import { buildGuide, createGuide, listGuideRecipes, memorySource, validateGuide } from '@x12i/made-easy';

const guide = await createGuide({ recipe: 'market.quickstart', subject: { name: 'Demo' } });
const draft = await validateGuide(memorySource(guide.files), { mode: 'draft' });
const release = await validateGuide(memorySource(guide.files), { mode: 'release' });

console.log(`recipes: ${listGuideRecipes().length}`);
console.log(`draft ok: ${draft.ok}`);
console.log(`release ok: ${release.ok}`);

// A Markdown-only build writes the human guide and the AI agent guide as pure Markdown. It needs no browser.
const markdown = await buildGuide({ kind: 'files', files: guide.files }, { mode: 'draft', formats: ['md'], zip: false });
console.log(`markdown guides: ${markdown.artifacts.map((a) => a.path).filter((p) => p.endsWith('.md')).sort().join(', ')}`);
console.log(`markdown edition complete: ${markdown.complete}`);
