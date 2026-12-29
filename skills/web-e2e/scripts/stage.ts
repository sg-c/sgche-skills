/** Materialize only the portable runner. The plugin cache may be read-only. */
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';

const source = join(import.meta.dirname, 'runner');
const root = resolve('.e2e');
const dest = join(root, '.runtime');
const marker = join(dest, '.sgche-web-e2e');
for (const path of [root, dest]) {
  if (existsSync(path) && lstatSync(path).isSymbolicLink()) {
    throw new Error(`Refusing to stage into a symlink: ${path}`);
  }
}
if (existsSync(dest) && !existsSync(marker)) {
  throw new Error(`Unknown runtime directory: ${dest}`);
}
mkdirSync(dest, { recursive: true });
writeFileSync(
  marker,
  'Generated runtime. Keep project data outside this directory.\n',
);
for (const file of readdirSync(source)) {
  if (
    file.endsWith('.ts') ||
    file === 'package.json' ||
    file === 'pnpm-lock.yaml'
  ) {
    const target = join(dest, file);
    if (existsSync(target) && !lstatSync(target).isFile()) {
      throw new Error(`Unexpected runtime entry: ${target}`);
    }
    copyFileSync(join(source, file), target);
  }
}
const ignore = join(root, '.gitignore');
if (!existsSync(ignore)) {
  writeFileSync(ignore, '/.runtime/\n/runs/\n/history.html\n/.auth/\n', {
    flag: 'wx',
  });
} else {
  console.log(
    'Existing .e2e/.gitignore preserved. Check exclusions for .runtime, runs, history.html and .auth.',
  );
}
console.log('Runner staged in', dest);
