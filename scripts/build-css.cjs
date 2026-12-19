const { execFileSync } = require('node:child_process');
const { mkdtempSync, writeFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

const folder = mkdtempSync(join(tmpdir(), 'compass-css-'));
const input = join(folder, 'input.css');
try {
  writeFileSync(input, '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n');
  execFileSync('npx', ['--yes', 'tailwindcss@3.4.17', '--config', 'scripts/tailwind.cjs',
    '--input', input, '--output', 'src/utilities.css', '--minify'], { stdio: 'inherit' });
} finally {
  rmSync(folder, { recursive: true, force: true });
}
