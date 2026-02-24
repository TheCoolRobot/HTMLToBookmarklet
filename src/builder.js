/**
 * builder.js — Core bookmarklet builder
 * Parses HTML, resolves dependencies, and packages everything into a bookmarklet.
 */

const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const { minify } = require('terser');
const { fetchOrReadResource } = require('./resolver');
const { KNOWN_CDNS } = require('./cdns');

/**
 * @param {string} htmlFilePath  Absolute path to the input HTML file
 * @param {object} opts
 * @param {'inject'|'iframe'|'shadow'} opts.strategy
 * @param {boolean} opts.inlineDeps   Fetch and inline CDN scripts
 * @param {boolean} opts.minify
 * @param {string}  opts.title
 * @returns {Promise<{bookmarklet: string, strategy: string, warnings: string[]}>}
 */
async function buildBookmarklet(htmlFilePath, opts = {}) {
  const {
    strategy = 'iframe',
    inlineDeps = false,
    minify: shouldMinify = true,
    title = 'bookmarklet',
  } = opts;

  const warnings = [];
  const baseDir = path.dirname(htmlFilePath);
  const rawHtml = fs.readFileSync(htmlFilePath, 'utf8');
  const dom = new JSDOM(rawHtml);
  const doc = dom.window.document;

  // ── 1. Collect and inline local assets ──────────────────────────────────
  await inlineLocalAssets(doc, baseDir, warnings);

  // ── 2. Optionally fetch + inline CDN dependencies ───────────────────────
  if (inlineDeps) {
    await inlineCDNScripts(doc, warnings);
  } else {
    rewriteCDNUrls(doc, warnings);
  }

  // ── 3. Serialize the processed HTML ─────────────────────────────────────
  const processedHtml = dom.serialize();

  // ── 4. Build the launcher code based on strategy ────────────────────────
  let launcherCode;
  switch (strategy) {
    case 'inject':
      launcherCode = buildInjectStrategy(processedHtml, title, warnings);
      break;
    case 'shadow':
      launcherCode = buildShadowStrategy(processedHtml, title, warnings);
      break;
    case 'iframe':
    default:
      launcherCode = buildIframeStrategy(processedHtml, title, warnings);
      break;
  }

  // ── 5. Minify ────────────────────────────────────────────────────────────
  let finalCode = launcherCode;
  if (shouldMinify) {
    try {
      const result = await minify(launcherCode, {
        compress: { passes: 2 },
        mangle: true,
        format: { comments: false },
      });
      finalCode = result.code;
    } catch (e) {
      warnings.push(`Minification failed (using unminified): ${e.message}`);
    }
  }

  // ── 6. Encode as bookmarklet ─────────────────────────────────────────────
  const bookmarklet = `javascript:${encodeBookmarklet(finalCode)}`;

  // Warn if oversized (browsers typically cap at ~2MB, practically ~64KB for UX)
  if (bookmarklet.length > 65536) {
    warnings.push(
      `Bookmarklet is ${(bookmarklet.length / 1024).toFixed(0)} KB. ` +
      `Some browsers may truncate bookmarklets over 64 KB. ` +
      `Consider using --strategy iframe (default) or removing --inline-deps.`
    );
  }

  return { bookmarklet, strategy, warnings };
}

// ── Strategies ──────────────────────────────────────────────────────────────

function buildIframeStrategy(html, title) {
  // Most robust: creates a full-screen floating iframe, injects the HTML as a blob URL
  return `
(function() {
  var TITLE = ${JSON.stringify(title)};
  var HTML  = ${JSON.stringify(html)};

  // Remove existing instance
  var existing = document.getElementById('__bm_' + TITLE);
  if (existing) { existing.remove(); return; }

  var blob = new Blob([HTML], { type: 'text/html' });
  var url  = URL.createObjectURL(blob);

  var overlay = document.createElement('div');
  overlay.id = '__bm_' + TITLE;
  overlay.style.cssText = [
    'position:fixed', 'inset:0', 'z-index:2147483647',
    'display:flex', 'flex-direction:column',
    'background:rgba(0,0,0,0.85)',
    'font-family:system-ui,sans-serif',
  ].join(';');

  var bar = document.createElement('div');
  bar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:6px 12px;background:#111;color:#fff;font-size:13px;flex-shrink:0;';
  bar.innerHTML = '<span>' + TITLE + '</span>';

  var close = document.createElement('button');
  close.textContent = '✕ Close';
  close.style.cssText = 'background:#333;color:#fff;border:1px solid #555;border-radius:4px;padding:3px 10px;cursor:pointer;font-size:12px;';
  close.onclick = function() { URL.revokeObjectURL(url); overlay.remove(); };
  bar.appendChild(close);

  var frame = document.createElement('iframe');
  frame.src = url;
  frame.style.cssText = 'flex:1;border:none;width:100%;background:#fff;';
  frame.allow = 'autoplay; camera; microphone; fullscreen';

  overlay.appendChild(bar);
  overlay.appendChild(frame);
  document.body.appendChild(overlay);
})();
`.trim();
}

function buildShadowStrategy(html, title) {
  // Injects into a Shadow DOM to isolate styles; scripts still run in page context
  return `
(function() {
  var TITLE = ${JSON.stringify(title)};
  var HTML  = ${JSON.stringify(html)};

  var existing = document.getElementById('__bm_' + TITLE);
  if (existing) { existing.remove(); return; }

  var host = document.createElement('div');
  host.id = '__bm_' + TITLE;
  host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;';

  var shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = HTML;

  // Re-execute scripts (innerHTML doesn't run them)
  shadow.querySelectorAll('script').forEach(function(s) {
    var ns = document.createElement('script');
    if (s.src) ns.src = s.src;
    else ns.textContent = s.textContent;
    Array.from(s.attributes).forEach(function(a) { ns.setAttribute(a.name, a.value); });
    s.replaceWith(ns);
  });

  document.body.appendChild(host);
})();
`.trim();
}

function buildInjectStrategy(html, title) {
  // Directly appends scripts/styles to the current page (no isolation)
  return `
(function() {
  var TITLE = ${JSON.stringify(title)};
  if (window['__bm_loaded_' + TITLE]) { console.warn(TITLE + ': already loaded'); return; }
  window['__bm_loaded_' + TITLE] = true;

  var parser = new DOMParser();
  var doc = parser.parseFromString(${JSON.stringify(html)}, 'text/html');

  // Inject styles
  doc.querySelectorAll('style').forEach(function(el) {
    document.head.appendChild(document.adoptNode(el));
  });
  doc.querySelectorAll('link[rel="stylesheet"]').forEach(function(el) {
    document.head.appendChild(document.adoptNode(el));
  });

  // Inject body content
  doc.querySelectorAll('body > *').forEach(function(el) {
    document.body.appendChild(document.adoptNode(el));
  });

  // Re-execute scripts
  doc.querySelectorAll('script').forEach(function(s) {
    var ns = document.createElement('script');
    if (s.src) ns.src = s.src;
    else ns.textContent = s.textContent;
    document.body.appendChild(ns);
  });
})();
`.trim();
}

// ── Asset processing helpers ────────────────────────────────────────────────

async function inlineLocalAssets(doc, baseDir, warnings) {
  // Inline local <script src="...">
  const scripts = Array.from(doc.querySelectorAll('script[src]'));
  for (const s of scripts) {
    const src = s.getAttribute('src');
    if (isExternal(src)) continue;
    try {
      const content = fs.readFileSync(path.resolve(baseDir, src), 'utf8');
      s.removeAttribute('src');
      s.textContent = content;
    } catch (e) {
      warnings.push(`Could not inline script: ${src} — ${e.message}`);
    }
  }

  // Inline local <link rel="stylesheet">
  const links = Array.from(doc.querySelectorAll('link[rel="stylesheet"]'));
  for (const l of links) {
    const href = l.getAttribute('href');
    if (isExternal(href)) continue;
    try {
      const content = fs.readFileSync(path.resolve(baseDir, href), 'utf8');
      const style = doc.createElement('style');
      style.textContent = content;
      l.replaceWith(style);
    } catch (e) {
      warnings.push(`Could not inline stylesheet: ${href} — ${e.message}`);
    }
  }

  // Inline local images as data URIs
  const imgs = Array.from(doc.querySelectorAll('img[src]'));
  for (const img of imgs) {
    const src = img.getAttribute('src');
    if (isExternal(src)) continue;
    try {
      const absPath = path.resolve(baseDir, src);
      const buf = fs.readFileSync(absPath);
      const ext = path.extname(src).slice(1).toLowerCase();
      const mime = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', svg: 'image/svg+xml', webp: 'image/webp' }[ext] || 'application/octet-stream';
      img.setAttribute('src', `data:${mime};base64,${buf.toString('base64')}`);
    } catch (e) {
      warnings.push(`Could not inline image: ${src}`);
    }
  }
}

async function inlineCDNScripts(doc, warnings) {
  const scripts = Array.from(doc.querySelectorAll('script[src]'));
  for (const s of scripts) {
    const src = s.getAttribute('src');
    if (!isExternal(src)) continue;
    try {
      const content = await fetchOrReadResource(src);
      s.removeAttribute('src');
      s.textContent = content;
    } catch (e) {
      warnings.push(`Could not fetch CDN script: ${src} — ${e.message}`);
    }
  }
}

function rewriteCDNUrls(doc, warnings) {
  // Map shorthand names to actual CDN URLs if they're relative-ish
  const scripts = Array.from(doc.querySelectorAll('script[src]'));
  for (const s of scripts) {
    const src = s.getAttribute('src');
    const resolved = KNOWN_CDNS[src];
    if (resolved) {
      s.setAttribute('src', resolved);
    }
  }
}

function isExternal(url) {
  return url && (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('//'));
}

function encodeBookmarklet(code) {
  // encodeURIComponent but preserve some chars for readability/compat
  return encodeURIComponent(code)
    .replace(/%20/g, ' ')
    .replace(/%2C/g, ',')
    .replace(/%3B/g, ';');
}

module.exports = { buildBookmarklet };