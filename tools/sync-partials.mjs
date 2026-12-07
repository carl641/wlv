#!/usr/bin/env node
/*
 * Copies partials/header.html and partials/footer.html into every page.
 *
 * Each page holds its own copy of the header and footer between marker
 * comments, so the site works as plain HTML with no build step. Edit the
 * partial once, then run:
 *
 *   node tools/sync-partials.mjs
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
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

let changed = 0;
for (const file of pages(root)) {
  const before = readFileSync(file, 'utf8');
  let after = before;
  for (const { name, html } of partials) {
    const pattern = new RegExp(`(<!-- partial:${name} -->\\n)[\\s\\S]*?(\\n<!-- /partial:${name} -->)`);
    after = after.replace(pattern, (_, open, close) => open + html + close);
  }
  if (after !== before) {
    writeFileSync(file, after);
    changed++;
  }
}
console.log(`Updated ${changed} page(s).`);
