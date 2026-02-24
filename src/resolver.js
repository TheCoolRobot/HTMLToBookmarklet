/**
 * resolver.js — Fetch remote or read local resources
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

/**
 * Fetch a URL or read a local file path.
 * @param {string} urlOrPath
 * @returns {Promise<string>}
 */
function fetchOrReadResource(urlOrPath) {
  if (urlOrPath.startsWith('http://') || urlOrPath.startsWith('https://') || urlOrPath.startsWith('//')) {
    const url = urlOrPath.startsWith('//') ? 'https:' + urlOrPath : urlOrPath;
    return fetchUrl(url);
  }
  return Promise.resolve(fs.readFileSync(path.resolve(urlOrPath), 'utf8'));
}

/**
 * Fetch a URL with redirect following.
 */
function fetchUrl(url, redirects = 5) {
  return new Promise((resolve, reject) => {
    if (redirects === 0) return reject(new Error(`Too many redirects: ${url}`));
    const mod = url.startsWith('https') ? https : http;
    const req = mod.get(url, {
      headers: {
        'User-Agent': 'html-to-bookmarklet/1.0 (https://github.com/you/html-to-bookmarklet)',
        'Accept': '*/*',
      },
      timeout: 15000,
    }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return resolve(fetchUrl(res.headers.location, redirects - 1));
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
      }
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
      res.on('error', reject);
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error(`Timeout fetching ${url}`)); });
  });
}

module.exports = { fetchOrReadResource, fetchUrl };