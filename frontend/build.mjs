import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { build } from 'esbuild';

function runGo(...args) {
  return execFileSync('go', args, { cwd: '..', encoding: 'utf8' }).trim();
}

async function collectLicenses() {
  const modules = new Map();
  modules.set('Go', runGo('env', 'GOROOT'));
  const deps = runGo(
    'list',
    '-mod=mod',
    '-deps',
    '-tags',
    'desktop,production',
    '-f',
    '{{with .Module}}{{.Path}}|{{.Dir}}{{end}}',
    'github.com/wailsapp/wails/v2',
    'github.com/natefinch/atomic',
  );
  for (const row of deps.split(/\r?\n/)) {
    if (row) {
      const [name, dir] = row.split('|');
      modules.set(name, dir);
    }
  }
  for (const name of ['preact', '@preact/signals', '@preact/signals-core', 'lucide-preact']) {
    modules.set(name, join('node_modules', name));
  }
  const notices = [];
  for (const [name, dir] of modules) {
    const names = await readdir(dir);
    const files = names.filter((file) => /^(licen[cs]e|notice|copying)([.-].*)?$/i.test(file));
    for (const file of files) {
      const content = await readFile(join(dir, file), 'utf8');
      notices.push([name, content.trim()].join('\n\n'));
    }
  }
  return notices.join('\n\n─────────────────────────────────────\n\n');
}

await mkdir('dist', { recursive: true });
await copyFile('index.html', 'dist/index.html');
const icon = new Resvg(await readFile('assets/core.svg'));
await writeFile('../winres/app.png', icon.render().asPng());
const notices = await collectLicenses();
const metadata = JSON.parse(await readFile('package.json', 'utf8'));

await build({
  entryPoints: ['src/panel.jsx'],
  outfile: 'dist/panel.js',
  bundle: true,
  jsx: 'automatic',
  jsxImportSource: 'preact',
  loader: { '.svg': 'dataurl' },
  target: 'chrome105',
  legalComments: 'inline',
  define: {
    APP_VERSION: JSON.stringify(metadata.version),
    APP_AUTHOR: JSON.stringify(metadata.author),
    DEFAULT_MOD_DIRECTORY: JSON.stringify(process.env.GTNH_MOD_DIRECTORY || ''),
    OPEN_SOURCE_NOTICES: JSON.stringify(notices),
  },
});
