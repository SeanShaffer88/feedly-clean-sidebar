import { readFile } from 'node:fs/promises';
import { Script } from 'node:vm';

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === '--help') {
    console.log('Usage: node inspect.mjs — read the bundled userscript settings without launching a browser.');
    return;
  }
  if (args.length) throw new Error('Unknown argument. Use --help.');
  const source = await readFile(new URL('./feedly-clean-sidebar.user.js', import.meta.url), 'utf8');
  // Compile only for syntax validation; never run the userscript or create a browser context.
  new Script(source, { filename: 'feedly-clean-sidebar.user.js' });
  const header = source.match(/^\/\/ ==UserScript==\r?\n([\s\S]+?)^\/\/ ==\/UserScript==\s*$/m)?.[1];
  if (!header) throw new Error('Userscript metadata block is missing.');
  const metadata = {};
  for (const [, key, value] of header.matchAll(/^\/\/\s+@(name|version|match|run-at|grant)\s+([^\r\n]+)/gm)) {
    (metadata[key] ??= []).push(value.trim());
  }
  for (const key of ['name', 'version', 'match', 'run-at', 'grant']) {
    if (!metadata[key]?.length) throw new Error('Missing userscript metadata: ' + key);
  }
  const list = source.match(/^\s*const SIDEBAR_LABELS = new Set\(\[([\s\S]+?)\]\);/m)?.[1];
  if (!list || !/^(?:\s*'[a-z ]+',\s*)+$/.test(list)) {
    throw new Error('Sidebar labels are not in the supported literal format.');
  }
  const sidebarLabels = Array.from(list.matchAll(/'([a-z ]+)'/g), match => match[1]);
  console.log(JSON.stringify({
    schemaVersion: 1,
    name: metadata.name[0], version: metadata.version[0], matches: metadata.match,
    runAt: metadata['run-at'][0], grants: metadata.grant, sidebarLabels,
  }));
}
main().catch(error => {
  console.error('Could not inspect userscript: ' + error.message);
  process.exitCode = 1;
});
