import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseUcam } from '../src/lib/ucam.js';
import { escapeHtml, html } from '../src/lib/html.js';
const catalog = [{ code: 'CSE 1111', title: 'Structured Programming Language', credits: 3 }, { code: 'CSE 1112', title: 'Programming Laboratory', credits: 1 }];
test('empty, garbage and malformed paste return no selectable academic results', () => {
  for (const input of ['', null, 'Hello world', '<script>alert(1)</script>', 'TOTAL 1234 9.9 nonsense']) assert.equal(parseUcam(input, catalog).filter(r => r.selected).length, 0);
});
test('UCAM horizontal grade and dropped/running statuses', () => {
  const rows = parseUcam('Fall 2026\nCSE 1111 Structured Programming Language 3.00 A 4.00\nCSE 1112 Programming Laboratory 1.00 Dp', catalog);
  assert.equal(rows[0].grade, 'A');
  assert.equal(rows[1].grade, 'DROPPED');
  assert.equal(rows[1].selected, false);
});
test('UCAM vertical records preserve course credits', () => {
  const rows = parseUcam('CSE 1111\nStructured Programming Language\n3.00\nA\n4.00\nCSE 1112\nProgramming Laboratory\n1.00\nB\n3.00', catalog);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].credits, 3);
  assert.equal(rows[1].credits, 1);
});
test('markdown-style records preserve repeats and ongoing courses', () => {
  const rows = parseUcam('| 241 | CSE 1111 | Structured Programming Language | 3.00 | C | 2.00 |\n| 242 | CSE 1111 | Structured Programming Language | 3.00 | A | 4.00 |\nCSE 1112 Programming Laboratory 1.00 Running', catalog);
  assert.equal(rows.length, 3);
  assert.equal(rows[0].grade, 'C'); assert.equal(rows[1].grade, 'A'); assert.equal(rows[2].grade, 'RUNNING');
});
test('HTML helpers escape text and attribute delimiters', () => {
  assert.equal(escapeHtml('<img src=x onerror="evil()">'), '&lt;img src=x onerror=&quot;evil()&quot;&gt;');
  assert.equal(String(html`<p>${'<script>'}</p>`), '<p>&lt;script&gt;</p>');
});
