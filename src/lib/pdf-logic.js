// Pure helpers for the browser-only PDF tools. No browser globals, no I/O —
// everything here is unit-tested; the heavy libraries load lazily in
// src/pdf-tools.js only when a tool is opened.

export function outputName(inputName, suffix, extension) {
  const base = String(inputName || 'document').replace(/\.[^.]+$/, '').trim() || 'document';
  return `${base}-${suffix}.${extension}`;
}

// "1-3, 5, 8-" -> [0,1,2,4,7,...] zero-based, clamped to pageCount.
export function parsePageSelection(spec, pageCount) {
  const pages = [];
  const seen = new Set();
  for (const part of String(spec || '').split(',')) {
    const token = part.trim();
    if (!token) continue;
    const range = token.match(/^(\d+)?\s*-\s*(\d+)?$/);
    const single = token.match(/^(\d+)$/);
    let from; let to;
    if (single) { from = to = +single[1]; }
    else if (range && (range[1] || range[2])) {
      from = range[1] ? +range[1] : 1;
      to = range[2] ? +range[2] : pageCount;
    } else return null;
    if (from < 1 || to < from) return null;
    for (let page = from; page <= Math.min(to, pageCount); page += 1) {
      if (!seen.has(page)) { seen.add(page); pages.push(page - 1); }
    }
  }
  return pages.length ? pages : null;
}

// Organize operations on a page order array (zero-based page indexes).
export function movePage(order, fromIndex, toIndex) {
  const next = [...order];
  if (fromIndex < 0 || fromIndex >= next.length) return next;
  const [page] = next.splice(fromIndex, 1);
  next.splice(Math.max(0, Math.min(toIndex, next.length)), 0, page);
  return next;
}

export function removePage(order, index) {
  return order.filter((_, i) => i !== index);
}

// Group pdf.js text items into lines. Items: { str, transform:[a,b,c,d,x,y],
// width, height, fontName }. Returns [{ text, size, y }] top-to-bottom.
export function textItemsToLines(items) {
  const rows = new Map();
  for (const item of items || []) {
    const text = String(item.str || '');
    if (!text.trim()) continue;
    const y = Math.round(item.transform?.[5] || 0);
    const size = Math.abs(item.transform?.[3] || item.height || 0);
    const key = [...rows.keys()].find(existing => Math.abs(existing - y) <= Math.max(2, size * 0.35));
    const row = rows.get(key ?? y) || [];
    row.push({ text, x: item.transform?.[4] || 0, size, width: item.width || 0 });
    rows.set(key ?? y, row);
  }
  return [...rows.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([y, parts]) => {
      parts.sort((a, b) => a.x - b.x);
      let text = '';
      let cursor = null;
      for (const part of parts) {
        if (cursor !== null && part.x - cursor > part.size * 0.25 && !text.endsWith(' ')) text += ' ';
        text += part.text;
        cursor = part.x + part.width;
      }
      return { text: text.replace(/\s+/g, ' ').trim(), size: Math.max(...parts.map(p => p.size)), y };
    })
    .filter(line => line.text);
}

// Markdown from extracted pages: [{ lines: [{text, size}] }]. Larger type
// becomes headings relative to the document's median body size.
export function pagesToMarkdown(pages) {
  const sizes = pages.flatMap(page => page.lines.map(line => line.size)).sort((a, b) => a - b);
  const body = sizes.length ? sizes[Math.floor(sizes.length / 2)] : 12;
  const blocks = [];
  for (const page of pages) {
    for (const line of page.lines) {
      const ratio = body ? line.size / body : 1;
      if (ratio >= 1.7) blocks.push(`# ${line.text}`);
      else if (ratio >= 1.35) blocks.push(`## ${line.text}`);
      else if (ratio >= 1.15) blocks.push(`### ${line.text}`);
      else if (/^([•·▪◦-]|\d+[.)])\s+/.test(line.text)) blocks.push(`- ${line.text.replace(/^([•·▪◦-]|\d+[.)])\s+/, '')}`);
      else blocks.push(line.text);
    }
    blocks.push('');
  }
  return blocks.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

// Wrap plain text to a character budget for drawing into a PDF page.
export function wrapText(text, maxChars) {
  const lines = [];
  for (const paragraph of String(text || '').split('\n')) {
    if (!paragraph.trim()) { lines.push(''); continue; }
    let line = '';
    for (const word of paragraph.split(/\s+/)) {
      if (line && line.length + 1 + word.length > maxChars) { lines.push(line); line = word; }
      else line = line ? `${line} ${word}` : word;
      while (line.length > maxChars) { lines.push(line.slice(0, maxChars)); line = line.slice(maxChars); }
    }
    if (line) lines.push(line);
  }
  return lines;
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function savedPercent(before, after) {
  if (!before || after >= before) return 0;
  return Math.round((1 - after / before) * 100);
}

// The 17 TeenyPDF-type tools Compass offers. `needs` lists lazy libraries.
export const PDF_TOOLS = [
  { id: 'merge', name: 'Merge PDF', detail: 'Combine PDFs in your order', accept: '.pdf', multiple: true },
  { id: 'organize', name: 'Organize PDF', detail: 'Reorder, delete or add pages', accept: '.pdf', multiple: true },
  { id: 'compress', name: 'Compress PDF', detail: 'Shrink for portals and email', accept: '.pdf' },
  { id: 'edit', name: 'Edit PDF', detail: 'Add text, images and shapes', accept: '.pdf' },
  { id: 'page-numbers', name: 'Page numbers', detail: 'Stamp numbers on every page', accept: '.pdf' },
  { id: 'protect', name: 'Protect PDF', detail: 'Add a password', accept: '.pdf' },
  { id: 'unlock', name: 'Unlock PDF', detail: 'Remove a password you know', accept: '.pdf' },
  { id: 'repair', name: 'Repair PDF', detail: 'Rebuild a damaged file', accept: '.pdf' },
  { id: 'pdfa', name: 'PDF to PDF/A', detail: 'Archival metadata copy', accept: '.pdf' },
  { id: 'pdf-jpg', name: 'PDF to JPG', detail: 'Each page as an image', accept: '.pdf' },
  { id: 'jpg-pdf', name: 'JPG to PDF', detail: 'Images into one PDF', accept: 'image/*', multiple: true },
  { id: 'pdf-markdown', name: 'PDF to Markdown', detail: 'Clean text for notes and AI', accept: '.pdf' },
  { id: 'pdf-word', name: 'PDF to Word', detail: 'Editable DOCX text', accept: '.pdf' },
  { id: 'pdf-ppt', name: 'PDF to PowerPoint', detail: 'Pages as slides', accept: '.pdf' },
  { id: 'word-pdf', name: 'Word to PDF', detail: 'DOCX into a clean PDF', accept: '.docx' },
  { id: 'excel-pdf', name: 'Excel to PDF', detail: 'Sheet as a printable table', accept: '.xlsx,.xls,.csv' },
  { id: 'html-pdf', name: 'HTML to PDF', detail: 'Paste HTML, get a PDF', accept: '.html,.htm' }
];
