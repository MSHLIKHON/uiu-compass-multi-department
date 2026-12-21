import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PDF_TOOLS, formatBytes, movePage, outputName, pagesToMarkdown,
  parsePageSelection, removePage, savedPercent, textItemsToLines, wrapText
} from '../src/lib/pdf-logic.js';

test('page selection parses ranges, open ends and dedupes', () => {
  assert.deepEqual(parsePageSelection('1-3, 5', 10), [0, 1, 2, 4]);
  assert.deepEqual(parsePageSelection('8-', 10), [7, 8, 9]);
  assert.deepEqual(parsePageSelection('-2, 2', 10), [0, 1]);
  assert.deepEqual(parsePageSelection('2-99', 4), [1, 2, 3]);
  assert.equal(parsePageSelection('abc', 10), null);
  assert.equal(parsePageSelection('5-2', 10), null);
  assert.equal(parsePageSelection('', 10), null);
});

test('organize move/remove keep a valid order', () => {
  assert.deepEqual(movePage([0, 1, 2, 3], 0, 2), [1, 2, 0, 3]);
  assert.deepEqual(movePage([0, 1, 2], 2, 0), [2, 0, 1]);
  assert.deepEqual(removePage([0, 1, 2], 1), [0, 2]);
});

test('text items group into ordered lines with spacing', () => {
  const item = (str, x, y, size = 12, width = 40) => ({ str, transform: [size, 0, 0, size, x, y], width, height: size });
  const lines = textItemsToLines([
    item('World', 90, 700), item('Hello', 40, 700), item('Title', 40, 740, 24, 80), item('  ', 0, 600)
  ]);
  assert.deepEqual(lines.map(line => line.text), ['Title', 'Hello World']);
  assert.equal(lines[0].size, 24);
});

test('markdown promotes large type to headings and bullets to lists', () => {
  const md = pagesToMarkdown([{ lines: [
    { text: 'Chapter One', size: 24 }, { text: 'Body text here.', size: 12 },
    { text: 'More body.', size: 12 }, { text: '• First point', size: 12 }
  ] }]);
  assert.match(md, /^# Chapter One/m);
  assert.match(md, /^- First point/m);
  assert.match(md, /Body text here\./);
});

test('wrap, names and sizes', () => {
  assert.deepEqual(wrapText('one two three four', 7), ['one two', 'three', 'four']);
  assert.equal(outputName('My Report.pdf', 'merged', 'pdf'), 'My Report-merged.pdf');
  assert.equal(outputName('', 'page-1', 'jpg'), 'document-page-1.jpg');
  assert.equal(formatBytes(1536), '1.5 KB');
  assert.equal(savedPercent(1000, 250), 75);
  assert.equal(savedPercent(1000, 1200), 0);
});

test('all seventeen TeenyPDF-type tools are listed once', () => {
  assert.equal(PDF_TOOLS.length, 17);
  assert.equal(new Set(PDF_TOOLS.map(tool => tool.id)).size, 17);
});
