#!/usr/bin/env node
/**
 * html-to-bookmarklet CLI
 * Transforms any HTML file (with dependencies) into a browser bookmarklet.
 */

const fs = require('fs');
const path = require('path');
const { buildBookmarklet } = require('../src/builder');

const args = process.argv.slice(2);
const flags = {};
const positional = [];

for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith('--')) {
    const [key, val] = args[i].slice(2).split('=');
    flags[key] = val ?? args[++i] ?? true;
  } else {
    positional.push(args[i]);
  }
}

const inputFile = positional[0];
if (!inputFile) {
  console.error(`
  html-to-bookmarklet — convert any HTML page into a browser bookmarklet

  Usage:
    html-to-bookmarklet <input.html> [options]

  Options:
    --out <file>        Write bookmarklet to file (default: stdout)
    --strategy <mode>   "inject" (default) | "iframe" | "shadow"
                        inject  — injects scripts/styles into current page
                        iframe  — runs app in a floating iframe overlay
                        shadow  — runs app inside a Shadow DOM container
    --inline-deps       Bundle CDN dependencies inline (base64/minified)
    --no-minify         Skip JS minification step
    --title <string>    Bookmarklet display title

  Examples:
    html-to-bookmarklet app.html --out bookmarklet.txt
    html-to-bookmarklet demo.html --strategy iframe
    html-to-bookmarklet synth.html --inline-deps --out synth.txt
`);
  process.exit(1);
}

const absInput = path.resolve(inputFile);
if (!fs.existsSync(absInput)) {
  console.error(`Error: File not found: ${absInput}`);
  process.exit(1);
}

(async () => {
  try {
    const result = await buildBookmarklet(absInput, {
      strategy: flags.strategy || 'iframe',
      inlineDeps: flags['inline-deps'] === true || flags['inline-deps'] === 'true',
      minify: flags['no-minify'] !== true && flags['no-minify'] !== 'true',
      title: flags.title || path.basename(inputFile, path.extname(inputFile)),
    });

    if (flags.out) {
      const outPath = path.resolve(flags.out);
      fs.writeFileSync(outPath, result.bookmarklet, 'utf8');
      console.error(`✓ Bookmarklet written to: ${outPath}`);
      console.error(`  Size: ${(result.bookmarklet.length / 1024).toFixed(1)} KB`);
      console.error(`  Strategy: ${result.strategy}`);
      if (result.warnings.length) {
        result.warnings.forEach(w => console.error(`  ⚠ ${w}`));
      }
    } else {
      process.stdout.write(result.bookmarklet + '\n');
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    if (process.env.DEBUG) console.error(err.stack);
    process.exit(1);
  }
})();