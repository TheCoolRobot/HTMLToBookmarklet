/**
 * cdns.js — Known CDN mappings for popular libraries
 * Keys: shorthand names or package-style imports
 * Values: full CDN URLs (prefer cdnjs or unpkg for reliability)
 */

const KNOWN_CDNS = {
  // ── 3D / Graphics ─────────────────────────────────────────────────────────
  'three.js':       'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  'three':          'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  'p5.js':          'https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.9.3/p5.min.js',
  'p5':             'https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.9.3/p5.min.js',
  'pixi.js':        'https://cdnjs.cloudflare.com/ajax/libs/pixi.js/7.3.2/pixi.min.js',
  'babylon.js':     'https://cdn.babylonjs.com/babylon.js',
  'konva.js':       'https://unpkg.com/konva@9/konva.min.js',
  'fabric.js':      'https://cdnjs.cloudflare.com/ajax/libs/fabric.js/5.3.1/fabric.min.js',

  // ── Audio ─────────────────────────────────────────────────────────────────
  'tone.js':        'https://cdnjs.cloudflare.com/ajax/libs/tone/14.7.77/Tone.js',
  'tone':           'https://cdnjs.cloudflare.com/ajax/libs/tone/14.7.77/Tone.js',
  'howler.js':      'https://cdnjs.cloudflare.com/ajax/libs/howler/2.2.4/howler.min.js',
  'howler':         'https://cdnjs.cloudflare.com/ajax/libs/howler/2.2.4/howler.min.js',
  'wavesurfer.js':  'https://unpkg.com/wavesurfer.js@7/dist/wavesurfer.min.js',

  // ── Animation ─────────────────────────────────────────────────────────────
  'gsap':           'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
  'gsap.js':        'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
  'anime.js':       'https://cdnjs.cloudflare.com/ajax/libs/animejs/3.2.1/anime.min.js',
  'anime':          'https://cdnjs.cloudflare.com/ajax/libs/animejs/3.2.1/anime.min.js',
  'motion.js':      'https://unpkg.com/framer-motion@11/dist/framer-motion.js',
  'lottie.js':      'https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie.min.js',

  // ── Data / Charts ─────────────────────────────────────────────────────────
  'd3.js':          'https://cdnjs.cloudflare.com/ajax/libs/d3/7.8.5/d3.min.js',
  'd3':             'https://cdnjs.cloudflare.com/ajax/libs/d3/7.8.5/d3.min.js',
  'chart.js':       'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.2/chart.umd.min.js',
  'plotly.js':      'https://cdnjs.cloudflare.com/ajax/libs/plotly.js/2.29.1/plotly.min.js',
  'vega.js':        'https://cdnjs.cloudflare.com/ajax/libs/vega/5.25.0/vega.min.js',

  // ── UI / Frameworks ───────────────────────────────────────────────────────
  'react':          'https://unpkg.com/react@18/umd/react.production.min.js',
  'react-dom':      'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js',
  'vue.js':         'https://cdnjs.cloudflare.com/ajax/libs/vue/3.4.21/vue.global.prod.min.js',
  'vue':            'https://cdnjs.cloudflare.com/ajax/libs/vue/3.4.21/vue.global.prod.min.js',
  'alpine.js':      'https://unpkg.com/alpinejs@3/dist/cdn.min.js',
  'jquery.js':      'https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js',
  'jquery':         'https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js',

  // ── Physics ───────────────────────────────────────────────────────────────
  'matter.js':      'https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.19.0/matter.min.js',
  'matter':         'https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.19.0/matter.min.js',
  'rapier':         'https://cdn.jsdelivr.net/npm/@dimforge/rapier2d-compat/rapier.es.js',

  // ── ML / AI ───────────────────────────────────────────────────────────────
  'tensorflow.js':  'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs',
  'ml5.js':         'https://unpkg.com/ml5@latest/dist/ml5.min.js',
  'brain.js':       'https://unpkg.com/brain.js',

  // ── Utilities ────────────────────────────────────────────────────────────
  'lodash.js':      'https://cdnjs.cloudflare.com/ajax/libs/lodash.js/4.17.21/lodash.min.js',
  'lodash':         'https://cdnjs.cloudflare.com/ajax/libs/lodash.js/4.17.21/lodash.min.js',
  'rxjs':           'https://cdnjs.cloudflare.com/ajax/libs/rxjs/7.8.1/rxjs.umd.min.js',
  'dayjs':          'https://cdnjs.cloudflare.com/ajax/libs/dayjs/1.11.10/dayjs.min.js',
  'marked.js':      'https://cdnjs.cloudflare.com/ajax/libs/marked/11.1.1/marked.min.js',
  'highlight.js':   'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js',
  'confetti.js':    'https://cdn.jsdelivr.net/npm/canvas-confetti@1/dist/confetti.browser.min.js',

  // ── WebGL Helpers ─────────────────────────────────────────────────────────
  'regl.js':        'https://unpkg.com/regl/dist/regl.min.js',
  'ogl.js':         'https://cdn.jsdelivr.net/npm/ogl/dist/ogl.umd.js',
  'webgl-utils.js': 'https://webglfundamentals.org/webgl/resources/webgl-utils.js',
};

/**
 * Suggest a CDN URL for a package name (fuzzy match).
 * @param {string} name
 * @returns {string|null}
 */
function suggestCDN(name) {
  const key = name.toLowerCase().replace(/[@^~]/g, '');
  return KNOWN_CDNS[key] || KNOWN_CDNS[key + '.js'] || null;
}

module.exports = { KNOWN_CDNS, suggestCDN };