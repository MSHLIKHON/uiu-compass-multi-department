import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFile(path.join(root, file), 'utf8');

const [html, appSource, dataSource, academicData, examRoutines] = await Promise.all([
  read('index.html'),
  read('src/app.js'),
  read('src/data.js'),
  read('src/data.json').then(JSON.parse),
  read('src/exam-routines.json').then(JSON.parse)
]);

assert.match(html, /<main\b/, 'index.html must include the application main landmark');
assert.match(html, /src\/data\.js/, 'index.html must load the data bootstrap');
assert.match(dataSource, /src\/app\.js|app\.js/, 'data bootstrap must load the application script');

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(ids).size, ids.length, 'HTML IDs must be unique');

const navTargets = [...html.matchAll(/id="tab-btn-([^"]+)"/g)].map(match => match[1]);
assert.deepEqual(navTargets, ['dashboard', 'record', 'advising', 'cgpa', 'tools'], 'primary navigation has exactly five destinations');
for (const tab of navTargets) {
  assert.ok(ids.includes(`tab-${tab}`), `navigation target #tab-${tab} must exist`);
}

assert.ok(!ids.includes('more-sections'), 'duplicate More menu must be removed');
assert.ok(!ids.includes('mobile-tab-select'), 'mobile uses the same five navigation buttons');
assert.equal([...html.matchAll(/class="tab-panel\b/g)].length, 17, 'all existing workspace tools remain available, plus CGPA Calculator, Academic Calendar and PDF Tools');

assert.match(appSource, /function switchTab\(/, 'tab navigation controller must exist');
assert.ok(Array.isArray(academicData.programs) && academicData.programs.length > 1, 'academic data must contain multiple programs');
assert.ok(examRoutines && typeof examRoutines === 'object', 'exam routine data must be a JSON object');

console.log(`Smoke checks passed: ${navTargets.length} sections, ${academicData.programs.length} programs, unique IDs verified.`);


assert.ok(ids.includes('tab-calculator'), 'CGPA Calculator panel must exist in Tools');

assert.ok(ids.includes('tab-calendar'), 'Academic Calendar panel must exist in Tools');
assert.ok(ids.includes('tab-pdf-tools'), 'PDF Tools panel must exist in Tools');
assert.ok(ids.includes('landing'), 'Landing page mount must exist');
