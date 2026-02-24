# html-to-bookmarklet

> Transform **any HTML file** — Three.js apps, Tone.js synthesizers, p5 sketches, whatever — into a single browser bookmarklet.

```
html-to-bookmarklet app.html --out my-app.txt
```

Drag the output into your browser bookmarks bar. Click it on any page to launch your app in a floating overlay.

---

## Features

- 🎯 **Three strategies** — `iframe` overlay, `shadow` DOM, or `inject` into page
- 📦 **Inline CDN deps** — bundles Three.js, Tone.js, D3, etc. for offline use
- 🖼 **Inlines local assets** — scripts, stylesheets, and images become data URIs
- 🗜 **Minification** — Terser pass for compact output
- 🌐 **Web UI** — drag-and-drop browser interface (no install needed)
- 📚 **40+ CDN shortcuts** — common libraries mapped to stable CDN URLs

---

## Install

```bash
npm install -g html-to-bookmarklet
# or use locally
npm install html-to-bookmarklet
npx html-to-bookmarklet app.html
```

**Requirements:** Node.js 16+

---

## CLI Usage

```bash
html-to-bookmarklet <input.html> [options]
```

### Options

| Flag | Default | Description |
|------|---------|-------------|
| `--out <file>` | stdout | Write bookmarklet to a file |
| `--strategy <mode>` | `iframe` | `iframe` \| `shadow` \| `inject` |
| `--inline-deps` | false | Fetch and bundle CDN scripts inline |
| `--no-minify` | — | Skip JS minification |
| `--title <string>` | filename | Bookmarklet display name |

### Examples

```bash
# Three.js globe → bookmarklet
html-to-bookmarklet examples/three-globe.html --out globe.txt

# Tone.js synth, fully offline
html-to-bookmarklet examples/synth.html --inline-deps --out synth.txt

# Shadow DOM mode, custom title
html-to-bookmarklet app.html --strategy shadow --title "My Tool" --out app.txt

# Quick preview (pipe to clipboard on mac)
html-to-bookmarklet app.html | pbcopy
```

---

## Strategies

### `iframe` (default — recommended)

Creates a full-screen floating overlay with a close button. Your HTML runs inside an `<iframe>` loaded from a `blob://` URL, giving it a fresh, isolated JavaScript context. Best for apps with their own full-screen UI.

```
┌─────────────────────────────┐
│ my-app              [✕ Close]│  ← top bar
├─────────────────────────────┤
│                             │
│   <iframe src="blob:...">   │  ← your app
│                             │
└─────────────────────────────┘
```

**Pros:** Full isolation, fresh JS context, works with any HTML  
**Cons:** Cannot read/modify the host page's DOM

---

### `shadow`

Injects your app into a Shadow DOM attached to the current page. CSS is scoped; JS runs in the page context.

**Pros:** Can access host page DOM, CSS isolation  
**Cons:** Some scripts behave differently in Shadow DOM

---

### `inject`

Appends your styles and body content directly into the host page. Scripts execute in the page context.

**Pros:** Full access to host page  
**Cons:** CSS may conflict, no isolation, can only load once per page

---

## Programmatic API

```js
const { buildBookmarklet } = require('html-to-bookmarklet');

const { bookmarklet, strategy, warnings } = await buildBookmarklet('/path/to/app.html', {
  strategy: 'iframe',    // 'iframe' | 'shadow' | 'inject'
  inlineDeps: false,     // fetch and bundle CDN scripts
  minify: true,          // terser minification
  title: 'My App',       // bookmarklet label
});

console.log(bookmarklet); // javascript:void(function(){...})()
```

---

## Web UI

No CLI? Use the browser-based UI — no install required.

Open `web-ui/index.html` in any browser (or host it anywhere static). Drop in an HTML file, pick your options, and get a bookmarklet instantly.

---

## Bundled CDN Library Shortcuts

You can reference these shorthand names as `<script src="...">` in your HTML — the builder will rewrite them to full CDN URLs:

| Shorthand | Library | CDN URL |
|-----------|---------|---------|
| `three.js` / `three` | Three.js r128 | cdnjs |
| `tone.js` / `tone` | Tone.js 14 | cdnjs |
| `p5.js` / `p5` | p5.js | cdnjs |
| `gsap` | GSAP 3 | cdnjs |
| `anime.js` / `anime` | Anime.js | cdnjs |
| `d3.js` / `d3` | D3.js v7 | cdnjs |
| `chart.js` | Chart.js 4 | cdnjs |
| `howler.js` / `howler` | Howler.js | cdnjs |
| `matter.js` | Matter.js | cdnjs |
| `pixi.js` | PixiJS | cdnjs |
| `react` | React 18 | unpkg |
| `vue` / `vue.js` | Vue 3 | cdnjs |
| `tensorflow.js` | TensorFlow.js | jsdelivr |
| `ml5.js` | ml5.js | unpkg |

See `src/cdns.js` for the full list (40+ libraries).

---

## Size & Browser Limits

| Bookmarklet size | Compatibility |
|-----------------|---------------|
| < 64 KB | ✅ All browsers |
| 64 KB – 500 KB | ⚠️ Works in Chrome/Firefox, may fail in Safari |
| > 500 KB | ❌ Consider using `--inline-deps` only for small libs |

**Tips for large apps:**
- Use `--strategy iframe` (default) — avoids inlining large scripts
- Only use `--inline-deps` for small helper libraries
- Keep Three.js/Tone.js as CDN URLs (they'll load at runtime)

---

## Examples

The `examples/` directory includes:

- **`three-globe.html`** — Draggable rotating 3D globe with Three.js
- **`synth.html`** — Polyphonic keyboard synthesizer with Tone.js

Build them:

```bash
npm run build:examples
```

---

## License

MIT