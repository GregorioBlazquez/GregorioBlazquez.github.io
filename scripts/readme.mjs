// Writes the README of the GitHub profile: node scripts/readme.mjs <file>
import { writeFile } from 'node:fs/promises';
import { loadModules, main, site } from './shared.mjs';

main(async () => {
  const [file] = process.argv.slice(2);
  if (!file) throw new Error('Usage: node scripts/readme.mjs <file>');
  const { getContent, readme } = await loadModules();
  await writeFile(file, readme(getContent('en'), site));
  console.log(`Written: ${file}`);
});
