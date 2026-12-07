#!/usr/bin/env node
/*
 * 1. Copies partials/header.html and partials/footer.html into every page.
 * 2. Rewrites site links ("/about-us/", "/assets/...") as relative paths
 *    ("../about-us/", "../assets/..."), so the site works both at a domain
 *    root and in a sub-folder such as https://user.github.io/wlv/.
 *
 * Write links in partials as root-relative ("/catalog/"); this script makes
 * them relative for each page. Edit a partial, then run:
 *
 *   node tools/sync-partials.mjs
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const skip = new Set(['.git', 'assets', 'partials', 'tools', 'node_modules']);
const partials = ['header', 'footer'].map((name) => ({
  name,
  html: readFileSync(join(root, 'partials', `${name}.html`), 'utf8').trim(),
}));

function pages(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return skip.has(entry) ? [] : pages(full);
    return entry.endsWith('.html') ? [full] : [];
  });
}

// Attribute values and CSS url()s that start with a single "/".
const ROOT_REF = /((?:href|src|action|poster|data-[a-z-]+)=")\/(?!\/)([^"]*)"|(url\()\/(?!\/)([^)]*)\)/g;

function relativize(html, prefix) {
  return html.replace(ROOT_REF, (m, attr, path, url, cssPath) => {
    if (attr) return `${attr}${prefix}${path}"`;
    return `${url}${prefix}${cssPath})`;
  });
}

let changed = 0;
for (const file of pages(root)) {
  const before = readFileSync(file, 'utf8');
  let after = before;
  for (const { name, html } of partials) {
    const pattern = new RegExp(`(<!-- partial:${name} -->\\n)[\\s\\S]*?(\\n<!-- /partial:${name} -->)`);
    after = after.replace(pattern, (_, open, close) => open + html + close);
  }
  const depth = relative(root, dirname(file)).split(sep).filter(Boolean).length;
  after = relativize(after, depth ? '../'.repeat(depth) : './');
  if (after !== before) {
    writeFileSync(file, after);
    changed++;
  }
}
console.log(`Updated ${changed} page(s).`);
