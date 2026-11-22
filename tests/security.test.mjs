import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { html, joinHtml, safeUrl } from '../src/lib/html.js';
const root = fileURLToPath(new URL('../', import.meta.url));
test('HTML composition preserves trusted structure and escapes imported leaf values', () => {
  const hostile = '\"><img src=x onerror=alert(1)><script>evil()</script>';
  const output = String(html`<ul>${joinHtml([html`<li title="${hostile}">${hostile}</li>`])}</ul>`);
  assert.ok(!output.includes('<img')); assert.ok(!output.includes('<script>'));
  assert.ok(output.includes('&quot;&gt;&lt;img'));
  assert.equal(String(html`<p>${['<b>fake</b>'].join('')}</p>`), '<p>&lt;b&gt;fake&lt;/b&gt;</p>');
  assert.equal(String(html`<a href="${'javascript:alert(1)'}">link</a>`), '<a href="">link</a>');
  for (const url of ['javascript:alert(1)', 'data:text/html,<script>', '  JaVaScRiPt:evil()', '//evil.test']) assert.equal(safeUrl(url), '');
});
test('application has no inline script or HTML event-handler attributes', () => {
  const page = readFileSync(root + 'index.html', 'utf8');
  const app = readFileSync(root + 'src/app.js', 'utf8');
  assert.doesNotMatch(page + app, /\son(?:click|input|change|load|error|submit)\s*=/i);
  assert.doesNotMatch(page, /<script(?![^>]*\bsrc=)[^>]*>/i);
  const policy = page.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  assert.ok(policy.includes("object-src 'none'"));
  assert.ok(!policy.match(/script-src[^;]*'unsafe-(?:inline|eval)'/));
  assert.doesNotMatch(app, /\beval\s*\(|new Function\s*\(/);
});
test('all JavaScript files parse; pure modules have no browser globals', () => {
  const files = readdirSync(root + 'src').filter(name => name.endsWith('.js')).map(name => 'src/' + name);
  files.push(...readdirSync(root + 'src/lib').filter(name => name.endsWith('.js')).map(name => 'src/lib/' + name));
  for (const file of files) {
    const result = spawnSync(process.execPath, ['--check', root + file], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
  }
  for (const file of ['academic', 'finance', 'state', 'ucam', 'planner', 'schema']) assert.doesNotMatch(readFileSync(root + `src/lib/${file}.js`, 'utf8'), /\b(?:document|window|localStorage)\b/);
});
