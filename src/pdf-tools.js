/*
 * UIU Compass PDF Tools — 17 TeenyPDF-type tools, 100% browser-only.
 * Files are read with the File API and processed locally; nothing is
 * uploaded. Heavy libraries lazy-load from jsDelivr only when a tool runs,
 * so the main app stays fast. Loaded on first open of the PDF Tools tab.
 */
(function () {
  'use strict';
  const CDN = 'https://cdn.jsdelivr.net/npm/';
  const LIBS = {
    pdfLib: CDN + '@cantoo/pdf-lib@2.11.1/dist/pdf-lib.min.js',
    fontkit: CDN + '@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js',
    regenerator: CDN + 'regenerator-runtime@0.14.1/runtime.min.js',
    jszip: CDN + 'jszip@3.10.1/dist/jszip.min.js',
    docx: CDN + 'docx@9.7.1/dist/index.iife.js',
    pptx: CDN + 'pptxgenjs@4.0.1/dist/pptxgen.bundle.js',
    mammoth: CDN + 'mammoth@1.13.0/mammoth.browser.min.js',
    html2canvas: CDN + 'html2canvas@1.4.1/dist/html2canvas.min.js',
    pdfjs: CDN + 'pdfjs-dist@4.10.38/build/pdf.min.mjs',
    pdfjsWorker: CDN + 'pdfjs-dist@4.10.38/build/pdf.worker.min.mjs',
    pdfjsBase: CDN + 'pdfjs-dist@4.10.38/',
    banglaFont: CDN + '@fontsource/hind-siliguri@5.2.5/files/hind-siliguri-bengali-400-normal.woff',
    banglaFontBold: CDN + '@fontsource/hind-siliguri@5.2.5/files/hind-siliguri-bengali-700-normal.woff'
  };
  // Only glyphs present in the repo's subset icon font (assets/icons.css).
  const TOOL_ICONS = {
    merge: ['fa-copy', 'tile-peach'], organize: ['fa-layer-group', 'tile-sky'],
    compress: ['fa-bolt', 'tile-mint'], edit: ['fa-pen-nib', 'tile-lilac'],
    'page-numbers': ['fa-newspaper', 'tile-butter'], protect: ['fa-shield-halved', 'tile-rose'],
    unlock: ['fa-circle-check', 'tile-mint'], repair: ['fa-wand-magic-sparkles', 'tile-sky'],
    pdfa: ['fa-floppy-disk', 'tile-butter'], 'pdf-jpg': ['fa-image', 'tile-peach'],
    'jpg-pdf': ['fa-file-import', 'tile-lilac'], 'pdf-markdown': ['fa-code', 'tile-sky'],
    'pdf-word': ['fa-book', 'tile-sky'], 'pdf-ppt': ['fa-film', 'tile-rose'],
    'word-pdf': ['fa-print', 'tile-peach'], 'excel-pdf': ['fa-chart-column', 'tile-mint'],
    'html-pdf': ['fa-globe', 'tile-lilac']
  };
  const TOOL_NOTES = {
    edit: 'Adds text, images and shapes on top of pages. It cannot rewrite text that is already inside the PDF.',
    compress: 'Optimize keeps text selectable. Strong mode rebuilds pages as images — smaller for scans, but text stops being selectable. Compass always keeps the smaller result.',
    unlock: 'Removes a password you know (or an owner/permissions lock). A forgotten open-password cannot be cracked — no tool can.',
    repair: 'Rebuilds a damaged file structure (broken index/trailer, truncated download). Pages whose data is truly missing cannot come back.',
    pdfa: 'True PDF/A archival compliance needs font embedding, colour profiles and validation that no browser library can honestly do. Compass will not stamp a fake PDF/A label — use Compress → Optimize for a clean archival copy instead.',
    'pdf-word': 'Extracts editable text and headings. Complex layout, tables and images will not match the original exactly. Scanned PDFs have no text to extract.',
    'pdf-markdown': 'Extracts text with heading detection. Scanned PDFs have no text layer, and multi-column layouts may read out of order.',
    'pdf-ppt': 'Each page becomes a full-slide image: looks exact, but slide text is not editable.',
    'word-pdf': 'Keeps headings, paragraphs, lists, tables and images in a clean layout. Exact Word styling, headers/footers and fields are not preserved.',
    'excel-pdf': 'Prints cell values as a clean table. Formulas show their last saved result; charts and cell styling are not carried over.',
    'html-pdf': 'Renders self-contained HTML to PDF pages. External images/fonts inside the HTML will not load, and text becomes part of the page image.'
  };

  let root = null;
  let lang = 'en';
  let logic = null;
  let toast = () => {};
  let currentTool = null;
  let files = [];
  let busy = false;
  const scriptCache = new Map();
  let pdfjsPromise = null;
  let fontBytesCache = null;

  const bn = () => lang === 'bn';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  function loadScript(url) {
    if (!scriptCache.has(url)) {
      scriptCache.set(url, new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = url;
        script.onload = () => resolve(true);
        script.onerror = () => { scriptCache.delete(url); reject(new Error('Library failed to load. Check your connection and try again.')); };
        document.head.append(script);
      }));
    }
    return scriptCache.get(url);
  }
  async function pdfLib() {
    await loadScript(LIBS.pdfLib);
    return window.PDFLib;
  }
  async function pdfjs() {
    if (!pdfjsPromise) {
      pdfjsPromise = import(LIBS.pdfjs).then(lib => {
        lib.GlobalWorkerOptions.workerSrc = LIBS.pdfjsWorker;
        return lib;
      }).catch(error => { pdfjsPromise = null; throw error; });
    }
    return pdfjsPromise;
  }
  async function openWithPdfjs(bytes, password) {
    const lib = await pdfjs();
    return lib.getDocument({
      data: bytes.slice(), password: password || undefined,
      cMapUrl: LIBS.pdfjsBase + 'cmaps/', cMapPacked: true,
      standardFontDataUrl: LIBS.pdfjsBase + 'standard_fonts/',
      isEvalSupported: false
    }).promise;
  }
  async function banglaFonts(doc) {
    await loadScript(LIBS.regenerator); // fontkit UMD expects regeneratorRuntime
    await loadScript(LIBS.fontkit);
    doc.registerFontkit(window.fontkit);
    if (!fontBytesCache) {
      const [regular, bold] = await Promise.all([
        fetch(LIBS.banglaFont).then(r => { if (!r.ok) throw new Error('Font load failed'); return r.arrayBuffer(); }),
        fetch(LIBS.banglaFontBold).then(r => { if (!r.ok) throw new Error('Font load failed'); return r.arrayBuffer(); })
      ]);
      fontBytesCache = { regular, bold };
    }
    return {
      regular: await doc.embedFont(fontBytesCache.regular, { subset: false }),
      bold: await doc.embedFont(fontBytesCache.bold, { subset: false })
    };
  }

  function download(bytes, name, type = 'application/pdf') {
    const blob = bytes instanceof Blob ? bytes : new Blob([bytes], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  const readBytes = file => file.arrayBuffer().then(buffer => new Uint8Array(buffer));

  // ---------- UI shell ----------
  function mount(el, options) {
    root = el;
    lang = options.lang || 'en';
    logic = options.logic;
    toast = options.toast || toast;
    if (currentTool) renderWorkspace();
    else renderGrid();
  }

  function renderGrid() {
    currentTool = null;
    files = [];
    root.innerHTML = `
      <div class="pdf-privacy"><span class="pastel-tile tile-mint" style="width:44px;height:44px;border-radius:13px"><i class="fa-solid fa-shield-halved" aria-hidden="true"></i></span>
        <span>${bn() ? 'সব tool তোমার browser-এর ভিতরেই চলে। File কোথাও upload হয় না — internet ছাড়াও একবার load হলে কাজ করে।'
                      : 'Every tool runs inside your browser. Files are never uploaded — once loaded, they even work offline.'}</span></div>
      <div class="pdf-grid">
        ${logic.PDF_TOOLS.map(tool => {
          const [icon, tone] = TOOL_ICONS[tool.id] || ['fa-file', 'tile-peach'];
          return `<button class="pdf-tool-card" data-pdf-tool="${tool.id}">
            <span class="pastel-tile ${tone}"><i class="fa-solid ${icon}" aria-hidden="true"></i></span>
            <h3>${esc(tool.name)}</h3><p>${esc(tool.detail)}</p></button>`;
        }).join('')}
      </div>`;
    root.querySelectorAll('[data-pdf-tool]').forEach(button =>
      button.addEventListener('click', () => openTool(button.dataset.pdfTool)));
  }

  function openTool(id) {
    currentTool = logic.PDF_TOOLS.find(tool => tool.id === id);
    files = [];
    organizeState = null;
    editState = null;
    renderWorkspace();
  }

  function field(label, inner) {
    return `<label class="pdf-field">${esc(label)}${inner}</label>`;
  }

  function optionsHtml(tool) {
    switch (tool.id) {
      case 'merge': return field(bn() ? 'Password (যদি থাকে)' : 'Password (if any)',
        '<input type="password" id="pdf-opt-password" autocomplete="off">');
      case 'compress': return field(bn() ? 'Mode' : 'Mode',
        `<select id="pdf-opt-mode"><option value="optimize">${bn() ? 'Optimize — text থাকবে' : 'Optimize — keeps text'}</option>
         <option value="strong">${bn() ? 'Strong — scan-এর জন্য ছোট' : 'Strong — smallest for scans'}</option></select>`)
        + field(bn() ? 'Strong quality' : 'Strong quality',
        '<select id="pdf-opt-quality"><option value="0.55">Small</option><option value="0.72" selected>Balanced</option><option value="0.85">High</option></select>');
      case 'page-numbers': return field(bn() ? 'Position' : 'Position',
          `<select id="pdf-opt-position"><option value="bottom-center">Bottom centre</option><option value="bottom-right">Bottom right</option>
           <option value="bottom-left">Bottom left</option><option value="top-center">Top centre</option><option value="top-right">Top right</option></select>`)
        + field(bn() ? 'Format' : 'Format',
          '<select id="pdf-opt-format"><option value="page">Page {n} of {total}</option><option value="plain">{n}</option><option value="slash">{n} / {total}</option></select>')
        + field(bn() ? 'শুরু সংখ্যা' : 'Start at', '<input type="number" id="pdf-opt-start" value="1" min="0">');
      case 'protect': return field(bn() ? 'নতুন password' : 'New password', '<input type="password" id="pdf-opt-password" autocomplete="new-password">')
        + field(bn() ? 'আবার লেখো' : 'Repeat password', '<input type="password" id="pdf-opt-password2" autocomplete="new-password">');
      case 'unlock': return field(bn() ? 'Password (জানা থাকলে)' : 'Password (if you know it)',
        '<input type="password" id="pdf-opt-password" autocomplete="off">');
      case 'pdf-jpg': return field(bn() ? 'Quality' : 'Quality',
        '<select id="pdf-opt-scale"><option value="1.5">Web · 108 dpi</option><option value="2.5" selected>Print · 180 dpi</option><option value="4">High · 288 dpi</option></select>')
        + field(bn() ? 'Pages (খালি = সব)' : 'Pages (blank = all)', '<input type="text" id="pdf-opt-pages" placeholder="1-3, 5">');
      case 'jpg-pdf': return field(bn() ? 'Page size' : 'Page size',
          '<select id="pdf-opt-size"><option value="fit">Fit image</option><option value="a4">A4</option><option value="letter">Letter</option></select>')
        + field(bn() ? 'Margin (pt)' : 'Margin (pt)', '<input type="number" id="pdf-opt-margin" value="36" min="0" max="144">');
      case 'edit': return field(bn() ? 'যোগ করার text' : 'Text to add', '<input type="text" id="pdf-opt-text" placeholder="Approved ✓">')
        + field(bn() ? 'Size' : 'Size', '<input type="number" id="pdf-opt-size" value="16" min="8" max="72">')
        + field(bn() ? 'রং' : 'Colour', '<input type="color" id="pdf-opt-color" value="#A83C06">')
        + field(bn() ? 'অথবা ছবি (signature/logo)' : 'Or an image (signature/logo)', '<input type="file" id="pdf-opt-image" accept="image/*">');
      case 'html-pdf': return field(bn() ? 'HTML paste করো (বা file দাও)' : 'Paste HTML (or drop a file)',
        '<textarea id="pdf-opt-html" placeholder="&lt;h1&gt;Hello UIU&lt;/h1&gt;&lt;p&gt;...&lt;/p&gt;"></textarea>');
      default: return '';
    }
  }

  function renderWorkspace() {
    const tool = currentTool;
    const note = TOOL_NOTES[tool.id];
    root.innerHTML = `
      <button class="pdf-back" id="pdf-back">← ${bn() ? 'সব PDF tool' : 'All PDF tools'}</button>
      <div class="pdf-workspace">
        <h3>${esc(tool.name)}</h3>
        <p class="pdf-sub">${esc(note || tool.detail)} ${bn() ? 'File তোমার device-এই থাকে।' : 'Your file stays on your device.'}</p>
        ${tool.id === 'pdfa' ? `
          <div class="pdf-run">
            <button class="landing-cta" id="pdf-goto-compress">${bn() ? 'Compress → Optimize ব্যবহার করো' : 'Use Compress → Optimize instead'}</button>
          </div>` : `
        <div class="pdf-drop" id="pdf-drop" role="button" tabindex="0" aria-label="${esc(tool.name)} file picker">
          <strong>${bn() ? 'File এখানে ছাড়ো বা click করো' : 'Drop your file here or click to choose'}</strong>
          <span>${tool.multiple ? (bn() ? 'একাধিক file নেওয়া যাবে' : 'Multiple files welcome') : esc(tool.accept)}</span>
          <input type="file" id="pdf-file" accept="${esc(tool.accept)}" ${tool.multiple ? 'multiple' : ''} hidden>
        </div>
        <div class="pdf-files" id="pdf-files"></div>
        <div id="pdf-extra"></div>
        <div class="pdf-options">${optionsHtml(tool)}</div>
        <div class="pdf-run">
          <button class="landing-cta big" id="pdf-run" disabled>${bn() ? 'তৈরি করো' : 'Create'} →</button>
          <span class="pdf-status" id="pdf-status" role="status"></span>
        </div>`}
      </div>`;
    root.querySelector('#pdf-back').addEventListener('click', renderGrid);
    if (tool.id === 'pdfa') {
      root.querySelector('#pdf-goto-compress').addEventListener('click', () => openTool('compress'));
      return;
    }
    const drop = root.querySelector('#pdf-drop');
    const input = root.querySelector('#pdf-file');
    drop.addEventListener('click', () => input.click());
    drop.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); input.click(); } });
    for (const type of ['dragover', 'dragenter']) drop.addEventListener(type, event => { event.preventDefault(); drop.classList.add('drag'); });
    for (const type of ['dragleave', 'drop']) drop.addEventListener(type, event => { event.preventDefault(); drop.classList.remove('drag'); });
    drop.addEventListener('drop', event => addFiles([...event.dataTransfer.files]));
    input.addEventListener('change', () => { addFiles([...input.files]); input.value = ''; });
    root.querySelector('#pdf-run').addEventListener('click', runTool);
    renderFiles();
    if (tool.id === 'html-pdf') {
      root.querySelector('#pdf-run').disabled = false;
    }
  }

  function addFiles(newFiles) {
    if (!newFiles.length) return;
    files = currentTool.multiple ? [...files, ...newFiles] : [newFiles[0]];
    renderFiles();
    if (currentTool.id === 'organize') prepareOrganize().catch(showError);
    if (currentTool.id === 'edit') prepareEdit().catch(showError);
  }

  function renderFiles() {
    const host = root.querySelector('#pdf-files');
    if (!host) return;
    host.innerHTML = files.map((file, index) => `
      <div class="pdf-file-row"><span class="grow">${esc(file.name)}</span><small>${logic.formatBytes(file.size)}</small>
      ${currentTool.multiple && index > 0 ? `<button data-move="${index}" aria-label="Move up">↑</button>` : ''}
      ${currentTool.multiple && index < files.length - 1 ? `<button data-move-down="${index}" aria-label="Move down">↓</button>` : ''}
      <button data-remove="${index}" aria-label="Remove file">×</button></div>`).join('');
    host.querySelectorAll('[data-remove]').forEach(button => button.addEventListener('click', () => {
      files.splice(+button.dataset.remove, 1);
      organizeState = null; editState = null;
      renderFiles();
      root.querySelector('#pdf-extra').innerHTML = '';
    }));
    host.querySelectorAll('[data-move]').forEach(button => button.addEventListener('click', () => {
      const i = +button.dataset.move; [files[i - 1], files[i]] = [files[i], files[i - 1]]; renderFiles();
    }));
    host.querySelectorAll('[data-move-down]').forEach(button => button.addEventListener('click', () => {
      const i = +button.dataset.moveDown; [files[i + 1], files[i]] = [files[i], files[i + 1]]; renderFiles();
    }));
    const run = root.querySelector('#pdf-run');
    if (run) run.disabled = !files.length && currentTool.id !== 'html-pdf';
  }

  function setStatus(message, kind = '') {
    const el = root.querySelector('#pdf-status');
    if (el) { el.textContent = message; el.className = 'pdf-status ' + kind; }
  }
  function showError(error) {
    console.error(error);
    setStatus(error?.message || String(error), 'error');
    busy = false;
    const run = root.querySelector('#pdf-run');
    if (run) run.disabled = false;
  }
  const opt = id => root.querySelector('#pdf-opt-' + id)?.value ?? '';

  async function runTool() {
    if (busy) return;
    busy = true;
    const run = root.querySelector('#pdf-run');
    if (run) run.disabled = true;
    setStatus(bn() ? 'কাজ চলছে…' : 'Working…');
    try {
      const message = await RUNNERS[currentTool.id]();
      setStatus(message, 'success');
      toast(message, 'success');
    } catch (error) {
      showError(error);
      return;
    }
    busy = false;
    if (run) run.disabled = false;
  }

  // ---------- Shared helpers ----------
  async function loadDoc(file, password) {
    const { PDFDocument } = await pdfLib();
    return PDFDocument.load(await readBytes(file), { password: password || undefined, ignoreEncryption: false });
  }
  async function renderPageCanvas(pdf, pageNumber, scale) {
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.min(8000, Math.floor(viewport.width));
    canvas.height = Math.min(8000, Math.floor(viewport.height));
    const context = canvas.getContext('2d');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: context, viewport }).promise;
    return { canvas, page, viewport };
  }
  const canvasBlob = (canvas, type = 'image/jpeg', quality = 0.9) =>
    new Promise(resolve => canvas.toBlob(resolve, type, quality));
  async function extractPages(file) {
    const pdf = await openWithPdfjs(await readBytes(file));
    const pages = [];
    for (let n = 1; n <= pdf.numPages; n += 1) {
      const page = await pdf.getPage(n);
      const content = await page.getTextContent();
      pages.push({ lines: logic.textItemsToLines(content.items) });
    }
    return pages;
  }

  // ---------- Organize ----------
  let organizeState = null; // { docs: [PDFDocument], order: [{doc, page}], thumbs }
  async function prepareOrganize() {
    const extra = root.querySelector('#pdf-extra');
    extra.innerHTML = `<p class="pdf-status">${bn() ? 'Page load হচ্ছে…' : 'Loading pages…'}</p>`;
    const docs = [];
    const order = [];
    for (let d = 0; d < files.length; d += 1) {
      const doc = await loadDoc(files[d]);
      docs.push(doc);
      for (let p = 0; p < doc.getPageCount(); p += 1) order.push({ doc: d, page: p });
    }
    organizeState = { docs, order };
    await renderOrganizeThumbs();
  }
  async function renderOrganizeThumbs() {
    const extra = root.querySelector('#pdf-extra');
    if (!organizeState) { extra.innerHTML = ''; return; }
    extra.innerHTML = `<p class="pdf-status" style="margin-top:14px">${bn() ? 'তীর দিয়ে page সাজাও, × দিয়ে বাদ দাও। আরো PDF যোগ করলে তার page শেষে যোগ হবে।' : 'Use arrows to reorder, × to delete. Adding another PDF appends its pages.'}</p>
      <div class="pdf-thumbs" id="pdf-thumbs"></div>`;
    const host = extra.querySelector('#pdf-thumbs');
    const pdfs = [];
    for (const file of files) pdfs.push(await openWithPdfjs(await readBytes(file)));
    for (let i = 0; i < organizeState.order.length; i += 1) {
      const { doc, page } = organizeState.order[i];
      const thumb = document.createElement('div');
      thumb.className = 'pdf-thumb';
      const { canvas } = await renderPageCanvas(pdfs[doc], page + 1, 0.32);
      thumb.append(canvas);
      const bar = document.createElement('div');
      bar.className = 'pdf-thumb-bar';
      bar.innerHTML = `<button data-org-left="${i}" aria-label="Move page left">←</button><span>${i + 1}</span>
        <button data-org-del="${i}" aria-label="Delete page">×</button><button data-org-right="${i}" aria-label="Move page right">→</button>`;
      thumb.append(bar);
      host.append(thumb);
    }
    host.querySelectorAll('[data-org-left]').forEach(b => b.addEventListener('click', () => {
      organizeState.order = logic.movePage(organizeState.order, +b.dataset.orgLeft, +b.dataset.orgLeft - 1);
      renderOrganizeThumbs().catch(showError);
    }));
    host.querySelectorAll('[data-org-right]').forEach(b => b.addEventListener('click', () => {
      organizeState.order = logic.movePage(organizeState.order, +b.dataset.orgRight, +b.dataset.orgRight + 1);
      renderOrganizeThumbs().catch(showError);
    }));
    host.querySelectorAll('[data-org-del]').forEach(b => b.addEventListener('click', () => {
      organizeState.order = logic.removePage(organizeState.order, +b.dataset.orgDel);
      renderOrganizeThumbs().catch(showError);
    }));
  }

  // ---------- Edit ----------
  let editState = null; // { pdf, page, marks: [{page,x,y,text,size,color,image}] }
  async function prepareEdit() {
    const pdf = await openWithPdfjs(await readBytes(files[0]));
    editState = { pdf, page: 1, marks: [] };
    await renderEditStage();
  }
  async function renderEditStage() {
    const extra = root.querySelector('#pdf-extra');
    if (!editState) { extra.innerHTML = ''; return; }
    const { canvas } = await renderPageCanvas(editState.pdf, editState.page, 1.6);
    extra.innerHTML = `
      <div class="pdf-options" style="align-items:center">
        <button class="landing-ghost" id="edit-prev">←</button>
        <span class="pdf-status">${bn() ? 'Page' : 'Page'} ${editState.page} / ${editState.pdf.numPages}</span>
        <button class="landing-ghost" id="edit-next">→</button>
        <span class="pdf-status">${bn() ? 'Page-এর যেখানে click করবে, সেখানে text/ছবি বসবে।' : 'Click on the page where the text or image should go.'}</span>
        <button class="landing-ghost" id="edit-undo">${bn() ? 'শেষটা বাদ দাও' : 'Undo last'}</button>
      </div>
      <div class="pdf-edit-stage" id="edit-stage"></div>
      <p class="pdf-status" style="margin-top:10px">${editState.marks.length} ${bn() ? 'টা যোগ করা হয়েছে' : 'addition(s) placed'}</p>`;
    const stage = extra.querySelector('#edit-stage');
    stage.append(canvas);
    for (const mark of editState.marks.filter(m => m.page === editState.page)) {
      const el = document.createElement('span');
      el.className = 'pdf-edit-mark';
      el.style.left = (mark.x * 100) + '%';
      el.style.top = (mark.y * 100) + '%';
      el.style.color = mark.color || '#A83C06';
      el.textContent = mark.image ? '🖼' : mark.text;
      stage.append(el);
    }
    stage.addEventListener('click', async event => {
      const rect = stage.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      const imageFile = root.querySelector('#pdf-opt-image')?.files?.[0];
      if (imageFile) {
        editState.marks.push({ page: editState.page, x, y, image: await readBytes(imageFile), imageType: imageFile.type });
      } else {
        const text = opt('text').trim();
        if (!text) { setStatus(bn() ? 'আগে যোগ করার text লেখো।' : 'Type the text to add first.', 'error'); return; }
        editState.marks.push({ page: editState.page, x, y, text, size: +opt('size') || 16, color: opt('color') || '#A83C06' });
      }
      renderEditStage().catch(showError);
    });
    extra.querySelector('#edit-prev').addEventListener('click', () => {
      editState.page = Math.max(1, editState.page - 1); renderEditStage().catch(showError);
    });
    extra.querySelector('#edit-next').addEventListener('click', () => {
      editState.page = Math.min(editState.pdf.numPages, editState.page + 1); renderEditStage().catch(showError);
    });
    extra.querySelector('#edit-undo').addEventListener('click', () => {
      editState.marks.pop(); renderEditStage().catch(showError);
    });
  }
  const hexRgb = (hex, rgb) => {
    const m = String(hex).match(/^#([0-9a-f]{6})$/i);
    if (!m) return rgb(0.66, 0.24, 0.02);
    const n = parseInt(m[1], 16);
    return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
  };

  // ---------- Text layout into a new PDF (Word / Excel) ----------
  async function textPdf(blocks, { landscape = false } = {}) {
    const { PDFDocument } = await pdfLib();
    const doc = await PDFDocument.create();
    const fonts = await banglaFonts(doc);
    const pageW = landscape ? 842 : 595;
    const pageH = landscape ? 595 : 842;
    const margin = 48;
    let page = doc.addPage([pageW, pageH]);
    let y = pageH - margin;
    const ensure = height => {
      if (y - height < margin) { page = doc.addPage([pageW, pageH]); y = pageH - margin; }
    };
    for (const block of blocks) {
      if (block.image) {
        try {
          const img = block.imageType === 'image/png' ? await doc.embedPng(block.image) : await doc.embedJpg(block.image);
          const scale = Math.min((pageW - margin * 2) / img.width, (pageH - margin * 2) / img.height, 1);
          ensure(img.height * scale + 12);
          page.drawImage(img, { x: margin, y: y - img.height * scale, width: img.width * scale, height: img.height * scale });
          y -= img.height * scale + 14;
        } catch { /* unsupported image encoding: skip honestly */ }
        continue;
      }
      const size = block.size || 11.5;
      const font = block.bold ? fonts.bold : fonts.regular;
      const maxChars = Math.max(24, Math.floor((pageW - margin * 2) / (size * 0.52)));
      for (const line of logic.wrapText(block.text, maxChars)) {
        ensure(size * 1.5);
        if (line) page.drawText(line, { x: margin + (block.indent || 0), y: y - size, size, font });
        y -= size * 1.5;
      }
      y -= block.gap ?? 6;
    }
    return doc.save();
  }

  // ---------- Runners ----------
  const RUNNERS = {
    async merge() {
      const { PDFDocument } = await pdfLib();
      const out = await PDFDocument.create();
      let pages = 0;
      for (const file of files) {
        const doc = await loadDoc(file, opt('password'));
        const copied = await out.copyPages(doc, doc.getPageIndices());
        copied.forEach(page => out.addPage(page));
        pages += copied.length;
      }
      download(await out.save(), logic.outputName(files[0].name, 'merged', 'pdf'));
      return bn() ? `${files.length}টা PDF, ${pages} page merge হয়েছে।` : `Merged ${files.length} PDFs, ${pages} pages.`;
    },

    async organize() {
      if (!organizeState?.order.length) throw new Error(bn() ? 'কোনো page বাকি নেই।' : 'No pages left to save.');
      const { PDFDocument } = await pdfLib();
      const out = await PDFDocument.create();
      for (const { doc, page } of organizeState.order) {
        const [copied] = await out.copyPages(organizeState.docs[doc], [page]);
        out.addPage(copied);
      }
      download(await out.save(), logic.outputName(files[0].name, 'organized', 'pdf'));
      return bn() ? `${organizeState.order.length} page সাজানো হয়েছে।` : `Saved ${organizeState.order.length} pages in your order.`;
    },

    async compress() {
      const file = files[0];
      const original = await readBytes(file);
      const { PDFDocument } = await pdfLib();
      const doc = await PDFDocument.load(original);
      doc.setTitle(''); doc.setAuthor(''); doc.setSubject(''); doc.setKeywords([]); doc.setProducer('UIU Compass');
      let best = await doc.save({ useObjectStreams: true });
      let mode = 'optimize';
      if (opt('mode') === 'strong') {
        const quality = +opt('quality') || 0.72;
        const pdf = await openWithPdfjs(original);
        const rebuilt = await PDFDocument.create();
        for (let n = 1; n <= pdf.numPages; n += 1) {
          const page = await pdf.getPage(n);
          const viewport = page.getViewport({ scale: 1 });
          const { canvas } = await renderPageCanvas(pdf, n, 2);
          const jpg = new Uint8Array(await (await canvasBlob(canvas, 'image/jpeg', quality)).arrayBuffer());
          const img = await rebuilt.embedJpg(jpg);
          const outPage = rebuilt.addPage([viewport.width, viewport.height]);
          outPage.drawImage(img, { x: 0, y: 0, width: viewport.width, height: viewport.height });
        }
        const strong = await rebuilt.save({ useObjectStreams: true });
        if (strong.length < best.length) { best = strong; mode = 'strong'; }
      }
      if (best.length >= original.length) {
        download(original, logic.outputName(file.name, 'compressed', 'pdf'));
        return bn() ? `এই file আর ছোট করা গেল না (${logic.formatBytes(original.length)}) — original-টাই দেওয়া হলো।`
                    : `This file could not shrink further (${logic.formatBytes(original.length)}) — kept the original.`;
      }
      download(best, logic.outputName(file.name, 'compressed', 'pdf'));
      const saved = logic.savedPercent(original.length, best.length);
      return bn() ? `${logic.formatBytes(original.length)} → ${logic.formatBytes(best.length)} (${saved}% ছোট, ${mode} mode)।`
                  : `${logic.formatBytes(original.length)} → ${logic.formatBytes(best.length)} (${saved}% smaller, ${mode} mode).`;
    },

    async edit() {
      if (!editState?.marks.length) throw new Error(bn() ? 'আগে page-এ click করে text বা ছবি বসাও।' : 'Click on the page to place text or an image first.');
      const { PDFDocument, rgb } = await pdfLib();
      const doc = await loadDoc(files[0]);
      const fonts = await banglaFonts(doc);
      for (const mark of editState.marks) {
        const page = doc.getPage(mark.page - 1);
        const { width, height } = page.getSize();
        if (mark.image) {
          const img = mark.imageType === 'image/png' ? await doc.embedPng(mark.image) : await doc.embedJpg(mark.image);
          const w = Math.min(180, width * 0.4);
          const h = w * img.height / img.width;
          page.drawImage(img, { x: mark.x * width, y: height * (1 - mark.y) - h, width: w, height: h });
        } else {
          page.drawText(mark.text, {
            x: mark.x * width, y: height * (1 - mark.y), size: mark.size || 16,
            font: fonts.bold, color: hexRgb(mark.color, rgb)
          });
        }
      }
      download(await doc.save(), logic.outputName(files[0].name, 'edited', 'pdf'));
      return bn() ? `${editState.marks.length}টা যোগ করে PDF তৈরি।` : `Saved PDF with ${editState.marks.length} addition(s).`;
    },

    async 'page-numbers'() {
      const { PDFDocument, StandardFonts, rgb } = await pdfLib();
      const doc = await loadDoc(files[0]);
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const position = opt('position');
      const format = opt('format');
      const start = parseInt(opt('start'), 10) || 0;
      const total = doc.getPageCount();
      doc.getPages().forEach((page, index) => {
        const n = start + index;
        const text = format === 'plain' ? String(n) : format === 'slash' ? `${n} / ${total}` : `Page ${n} of ${total}`;
        const size = 10;
        const textWidth = font.widthOfTextAtSize(text, size);
        const { width, height } = page.getSize();
        const x = position.endsWith('right') ? width - 36 - textWidth
          : position.endsWith('left') ? 36 : (width - textWidth) / 2;
        const y = position.startsWith('top') ? height - 30 : 24;
        page.drawText(text, { x, y, size, font, color: rgb(0.35, 0.32, 0.3) });
      });
      download(await doc.save(), logic.outputName(files[0].name, 'numbered', 'pdf'));
      return bn() ? `${total} page-এ নম্বর বসেছে।` : `Numbered ${total} pages.`;
    },

    async protect() {
      const password = opt('password');
      if (!password) throw new Error(bn() ? 'Password দাও।' : 'Enter a password.');
      if (password !== opt('password2')) throw new Error(bn() ? 'দুই password মিলছে না।' : 'Passwords do not match.');
      const doc = await loadDoc(files[0]);
      await doc.encrypt({ userPassword: password, ownerPassword: password });
      download(await doc.save(), logic.outputName(files[0].name, 'protected', 'pdf'));
      return bn() ? 'Password দেওয়া PDF তৈরি। Password ভুলে গেলে খোলা যাবে না — যত্নে রাখো।'
                  : 'Protected PDF created. If you forget the password it cannot be opened — keep it safe.';
    },

    async unlock() {
      const doc = await loadDoc(files[0], opt('password'));
      download(await doc.save(), logic.outputName(files[0].name, 'unlocked', 'pdf'));
      return bn() ? 'Password সরিয়ে PDF তৈরি।' : 'Password removed — unlocked PDF saved.';
    },

    async repair() {
      const { PDFDocument } = await pdfLib();
      const doc = await PDFDocument.load(await readBytes(files[0]), { ignoreEncryption: true, updateFields: false });
      const pages = doc.getPageCount();
      if (!pages) throw new Error(bn() ? 'কোনো page উদ্ধার করা গেল না — file-টা বেশি ক্ষতিগ্রস্ত।' : 'No pages could be recovered — the file is too damaged.');
      download(await doc.save({ useObjectStreams: true }), logic.outputName(files[0].name, 'repaired', 'pdf'));
      return bn() ? `${pages} page উদ্ধার করে নতুন file তৈরি।` : `Recovered ${pages} pages into a rebuilt file.`;
    },

    async 'pdf-jpg'() {
      const pdf = await openWithPdfjs(await readBytes(files[0]));
      const scale = +opt('scale') || 2.5;
      const selection = opt('pages').trim()
        ? logic.parsePageSelection(opt('pages'), pdf.numPages)
        : Array.from({ length: pdf.numPages }, (_, i) => i);
      if (!selection) throw new Error(bn() ? 'Page নম্বর ঠিকমতো লেখো, যেমন 1-3, 5' : 'Write pages like 1-3, 5');
      const images = [];
      for (const index of selection) {
        const { canvas } = await renderPageCanvas(pdf, index + 1, scale);
        images.push({ name: logic.outputName(files[0].name, 'page-' + (index + 1), 'jpg'), blob: await canvasBlob(canvas) });
      }
      if (images.length === 1) {
        download(images[0].blob, images[0].name, 'image/jpeg');
      } else {
        await loadScript(LIBS.jszip);
        const zip = new window.JSZip();
        images.forEach(image => zip.file(image.name, image.blob));
        download(await zip.generateAsync({ type: 'blob' }), logic.outputName(files[0].name, 'pages', 'zip'), 'application/zip');
      }
      return bn() ? `${images.length} page-এর ছবি তৈরি।` : `Created ${images.length} page image(s).`;
    },

    async 'jpg-pdf'() {
      const { PDFDocument } = await pdfLib();
      const doc = await PDFDocument.create();
      const sizeMode = opt('size');
      const margin = Math.max(0, +opt('margin') || 0);
      for (const file of files) {
        let img;
        if (file.type === 'image/jpeg') img = await doc.embedJpg(await readBytes(file));
        else if (file.type === 'image/png') img = await doc.embedPng(await readBytes(file));
        else {
          const bitmap = await createImageBitmap(file);
          const canvas = document.createElement('canvas');
          canvas.width = bitmap.width; canvas.height = bitmap.height;
          canvas.getContext('2d').drawImage(bitmap, 0, 0);
          img = await doc.embedPng(new Uint8Array(await (await canvasBlob(canvas, 'image/png')).arrayBuffer()));
        }
        const dims = sizeMode === 'a4' ? [595, 842] : sizeMode === 'letter' ? [612, 792]
          : [img.width * 72 / 96 + margin * 2, img.height * 72 / 96 + margin * 2];
        const page = doc.addPage(dims);
        const scale = Math.min((dims[0] - margin * 2) / img.width, (dims[1] - margin * 2) / img.height);
        const w = img.width * scale; const h = img.height * scale;
        page.drawImage(img, { x: (dims[0] - w) / 2, y: (dims[1] - h) / 2, width: w, height: h });
      }
      download(await doc.save(), logic.outputName(files[0].name, 'pdf', 'pdf'));
      return bn() ? `${files.length}টা ছবি দিয়ে PDF তৈরি।` : `Created a ${files.length}-page PDF from your images.`;
    },

    async 'pdf-markdown'() {
      const pages = await extractPages(files[0]);
      const markdown = logic.pagesToMarkdown(pages);
      if (markdown.trim().length < 10) throw new Error(bn() ? 'এই PDF-এ text পাওয়া গেল না — সম্ভবত scanned ছবি।' : 'No text found in this PDF — it is probably a scan.');
      download(new Blob([markdown], { type: 'text/markdown' }), logic.outputName(files[0].name, 'markdown', 'md'), 'text/markdown');
      return bn() ? `${pages.length} page থেকে Markdown তৈরি।` : `Markdown created from ${pages.length} pages.`;
    },

    async 'pdf-word'() {
      const pages = await extractPages(files[0]);
      if (!pages.some(page => page.lines.length)) throw new Error(bn() ? 'এই PDF-এ text পাওয়া গেল না — সম্ভবত scanned ছবি।' : 'No text found in this PDF — it is probably a scan.');
      await loadScript(LIBS.docx);
      const { Document, Packer, Paragraph, HeadingLevel, TextRun } = window.docx;
      const sizes = pages.flatMap(page => page.lines.map(line => line.size)).sort((a, b) => a - b);
      const body = sizes[Math.floor(sizes.length / 2)] || 12;
      const children = [];
      for (const page of pages) {
        for (const line of page.lines) {
          const ratio = line.size / body;
          const heading = ratio >= 1.7 ? HeadingLevel.HEADING_1 : ratio >= 1.35 ? HeadingLevel.HEADING_2 : ratio >= 1.15 ? HeadingLevel.HEADING_3 : null;
          children.push(new Paragraph(heading
            ? { heading, children: [new TextRun(line.text)] }
            : { children: [new TextRun(line.text)], spacing: { after: 120 } }));
        }
      }
      const blob = await Packer.toBlob(new Document({ sections: [{ children }] }));
      download(blob, logic.outputName(files[0].name, 'word', 'docx'),
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      return bn() ? 'Editable Word file তৈরি। Layout হুবহু নাও মিলতে পারে।' : 'Editable Word file created. Layout may differ from the original.';
    },

    async 'pdf-ppt'() {
      const pdf = await openWithPdfjs(await readBytes(files[0]));
      await loadScript(LIBS.pptx);
      const first = await pdf.getPage(1);
      const viewport = first.getViewport({ scale: 1 });
      const widthIn = 10;
      const heightIn = Math.max(2.5, Math.min(10, widthIn * viewport.height / viewport.width));
      const pptx = new window.PptxGenJS();
      pptx.defineLayout({ name: 'COMPASS', width: widthIn, height: heightIn });
      pptx.layout = 'COMPASS';
      for (let n = 1; n <= pdf.numPages; n += 1) {
        const { canvas } = await renderPageCanvas(pdf, n, 2);
        const slide = pptx.addSlide();
        slide.addImage({ data: canvas.toDataURL('image/jpeg', 0.88), x: 0, y: 0, w: widthIn, h: heightIn });
      }
      await pptx.writeFile({ fileName: logic.outputName(files[0].name, 'slides', 'pptx') });
      return bn() ? `${pdf.numPages} slide তৈরি — প্রতিটা page একটা ছবি হিসেবে।` : `Created ${pdf.numPages} slides — each page as a full-slide image.`;
    },

    async 'word-pdf'() {
      await loadScript(LIBS.mammoth);
      const result = await window.mammoth.convertToHtml({ arrayBuffer: await files[0].arrayBuffer() });
      const parsed = new DOMParser().parseFromString(result.value, 'text/html');
      const blocks = [];
      const walk = node => {
        for (const child of node.children) {
          const tag = child.tagName.toLowerCase();
          if (tag === 'img') {
            const src = child.getAttribute('src') || '';
            const match = src.match(/^data:(image\/(?:png|jpeg));base64,(.+)$/);
            if (match) blocks.push({ image: Uint8Array.from(atob(match[2]), ch => ch.charCodeAt(0)), imageType: match[1] });
          } else if (/^h[1-6]$/.test(tag)) {
            blocks.push({ text: child.textContent.trim(), size: 20 - (+tag[1]) * 1.6, bold: true, gap: 10 });
          } else if (tag === 'li') {
            blocks.push({ text: '•  ' + child.textContent.trim(), indent: 14, gap: 2 });
          } else if (tag === 'table') {
            for (const row of child.querySelectorAll('tr')) {
              blocks.push({ text: [...row.children].map(cell => cell.textContent.trim()).join('   |   '), gap: 2 });
            }
            blocks.push({ text: '', gap: 8 });
          } else if (tag === 'p' || tag === 'div') {
            if (child.querySelector('img')) walk(child);
            else if (child.textContent.trim()) blocks.push({ text: child.textContent.trim() });
          } else walk(child);
        }
      };
      walk(parsed.body);
      if (!blocks.length) throw new Error(bn() ? 'Word file-এ কিছু পাওয়া গেল না।' : 'Nothing readable found in that Word file.');
      download(await textPdf(blocks), logic.outputName(files[0].name, 'pdf', 'pdf'));
      return bn() ? 'Word থেকে PDF তৈরি।' : 'PDF created from your Word file.';
    },

    async 'excel-pdf'() {
      const rows = await readSpreadsheet(files[0]);
      if (!rows.length) throw new Error(bn() ? 'Sheet-এ data পাওয়া গেল না।' : 'No data found in that sheet.');
      const columns = Math.max(...rows.map(row => row.length));
      const widths = Array.from({ length: columns }, (_, i) =>
        Math.min(28, Math.max(6, ...rows.map(row => String(row[i] ?? '').length))));
      const blocks = rows.map((row, index) => ({
        text: row.map((cell, i) => String(cell ?? '').slice(0, widths[i]).padEnd(widths[i])).join('  ').trimEnd(),
        size: columns > 6 ? 9.5 : 11,
        bold: index === 0,
        gap: 1
      }));
      download(await textPdf(blocks, { landscape: columns > 5 }), logic.outputName(files[0].name, 'pdf', 'pdf'));
      return bn() ? `${rows.length} row দিয়ে PDF তৈরি।` : `PDF created with ${rows.length} rows.`;
    },

    async 'html-pdf'() {
      let source = opt('html').trim();
      if (!source && files.length) source = await files[0].text();
      if (!source) throw new Error(bn() ? 'HTML paste করো বা .html file দাও।' : 'Paste HTML or drop an .html file.');
      const clean = source
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
        .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
        .replace(/javascript:/gi, '');
      const frame = document.createElement('iframe');
      frame.setAttribute('sandbox', 'allow-same-origin');
      frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0;background:#fff';
      frame.srcdoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
        body{font-family:Inter,"Hind Siliguri",system-ui,sans-serif;color:#231F1C;margin:48px;line-height:1.6}
        img{max-width:100%} table{border-collapse:collapse} td,th{border:1px solid #ccc;padding:6px 10px}
        </style></head><body>${clean}</body></html>`;
      document.body.append(frame);
      try {
        await new Promise(resolve => { frame.onload = resolve; window.setTimeout(resolve, 2500); });
        await loadScript(LIBS.html2canvas);
        const docEl = frame.contentDocument.documentElement;
        const canvas = await window.html2canvas(docEl, { scale: 2, backgroundColor: '#ffffff', windowWidth: 794 });
        const { PDFDocument } = await pdfLib();
        const doc = await PDFDocument.create();
        const pageW = 595; const pageH = 842;
        const sliceH = Math.floor(canvas.width * pageH / pageW);
        let pages = 0;
        for (let y = 0; y < canvas.height; y += sliceH) {
          const slice = document.createElement('canvas');
          slice.width = canvas.width;
          slice.height = Math.min(sliceH, canvas.height - y);
          const ctx = slice.getContext('2d');
          ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, slice.width, slice.height);
          ctx.drawImage(canvas, 0, y, canvas.width, slice.height, 0, 0, canvas.width, slice.height);
          const img = await doc.embedJpg(new Uint8Array(await (await canvasBlob(slice, 'image/jpeg', 0.9)).arrayBuffer()));
          const page = doc.addPage([pageW, pageH]);
          page.drawImage(img, { x: 0, y: pageH - pageW * slice.height / slice.width, width: pageW, height: pageW * slice.height / slice.width });
          pages += 1;
        }
        download(await doc.save(), logic.outputName(files[0]?.name || 'page.html', 'pdf', 'pdf'));
        return bn() ? `HTML থেকে ${pages} page-এর PDF তৈরি।` : `Created a ${pages}-page PDF from your HTML.`;
      } finally {
        frame.remove();
      }
    }
  };

  // Minimal XLSX/CSV reader: values only, no vulnerable parser dependency.
  async function readSpreadsheet(file) {
    if (/\.csv$/i.test(file.name) || file.type === 'text/csv') {
      const text = await file.text();
      return text.split(/\r?\n/).filter(line => line.trim()).map(line => {
        const cells = [];
        let cell = ''; let quoted = false;
        for (let i = 0; i < line.length; i += 1) {
          const ch = line[i];
          if (quoted) {
            if (ch === '"' && line[i + 1] === '"') { cell += '"'; i += 1; }
            else if (ch === '"') quoted = false;
            else cell += ch;
          } else if (ch === '"') quoted = true;
          else if (ch === ',') { cells.push(cell); cell = ''; }
          else cell += ch;
        }
        cells.push(cell);
        return cells;
      });
    }
    await loadScript(LIBS.jszip);
    const zip = await window.JSZip.loadAsync(await file.arrayBuffer());
    const shared = [];
    const sharedFile = zip.file('xl/sharedStrings.xml');
    if (sharedFile) {
      const parsed = new DOMParser().parseFromString(await sharedFile.async('text'), 'application/xml');
      for (const item of parsed.getElementsByTagName('si')) {
        shared.push([...item.getElementsByTagName('t')].map(node => node.textContent).join(''));
      }
    }
    const sheetName = Object.keys(zip.files).filter(name => /^xl\/worksheets\/sheet\d+\.xml$/.test(name)).sort()[0];
    if (!sheetName) throw new Error(bn() ? 'Excel file-টা পড়া গেল না।' : 'That Excel file could not be read.');
    const sheet = new DOMParser().parseFromString(await zip.file(sheetName).async('text'), 'application/xml');
    const columnIndex = ref => {
      let index = 0;
      for (const ch of ref.replace(/\d+/g, '')) index = index * 26 + (ch.charCodeAt(0) - 64);
      return index - 1;
    };
    const rows = [];
    for (const rowEl of sheet.getElementsByTagName('row')) {
      const row = [];
      for (const cell of rowEl.getElementsByTagName('c')) {
        const index = columnIndex(cell.getAttribute('r') || 'A1');
        const type = cell.getAttribute('t');
        const valueEl = cell.getElementsByTagName('v')[0];
        const inlineEl = cell.getElementsByTagName('is')[0];
        let value = '';
        if (type === 's' && valueEl) value = shared[+valueEl.textContent] ?? '';
        else if (type === 'inlineStr' && inlineEl) value = [...inlineEl.getElementsByTagName('t')].map(node => node.textContent).join('');
        else if (valueEl) value = valueEl.textContent;
        row[index] = value;
      }
      rows.push(Array.from({ length: row.length }, (_, i) => row[i] ?? ''));
    }
    return rows.filter(row => row.some(cell => String(cell).trim()));
  }

  window.UIU_PDF_TOOLS = { mount };
})();
