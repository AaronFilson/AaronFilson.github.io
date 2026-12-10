// Static verification suite for AaronFilson.github.io:
// checks HTML pages for required accessibility landmarks, canonical/meta tags,
// local asset & internal link integrity, and absence of stale portfolio metrics.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const PAGES = [
  'index.html',
  'case-studies/glazecalc.html',
  'case-studies/studiomanager-architecture.html'
];

const FORBIDDEN_PATTERNS = [
  { pattern: /\b57\s+(?:live\s+)?languages\b/i, reason: 'Stale Glazecalc language count (expected 105)' },
  { pattern: /11,500\s+SSG/i, reason: 'Stale Glazecalc SSG page count (expected 24,400+)' },
  { pattern: /3,950\+\s+tests/i, reason: 'Stale Glazecalc test count (expected 4,450+)' },
  { pattern: /7-tier/i, reason: 'Stale pre-pivot DCI Tailor geostatistics claim' }
];

const errors = [];
const titles = new Set();

for (const rel of PAGES) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) {
    errors.push(`Missing expected page: ${rel}`);
    continue;
  }
  const html = fs.readFileSync(full, 'utf8');
  const dir = path.dirname(full);

  if (!/^<!doctype html>/i.test(html.trimStart())) {
    errors.push(`${rel}: missing <!doctype html>`);
  }
  if (!/<html\s+lang="en"/i.test(html)) {
    errors.push(`${rel}: missing <html lang="en">`);
  }

  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  if (!titleMatch) {
    errors.push(`${rel}: missing <title>`);
  } else if (titles.has(titleMatch[1])) {
    errors.push(`${rel}: duplicate <title> "${titleMatch[1]}"`);
  } else {
    titles.add(titleMatch[1]);
  }

  if (!/<meta\s+name="description"\s+content="[^"]{30,}"/i.test(html)) {
    errors.push(`${rel}: missing or too-short <meta name="description">`);
  }
  if (!/<link\s+rel="canonical"\s+href="https:\/\/aaronfilson\.github\.io\//i.test(html)) {
    errors.push(`${rel}: missing canonical link`);
  }
  if (!/<a\s+class="skip-link"\s+href="#main">/i.test(html) || !/<main\s+id="main">/i.test(html)) {
    errors.push(`${rel}: missing skip-link or <main id="main"> landmark`);
  }
  if ((html.match(/<h1\b/gi) || []).length !== 1) {
    errors.push(`${rel}: expected exactly one <h1>`);
  }

  for (const { pattern, reason } of FORBIDDEN_PATTERNS) {
    if (pattern.test(html)) {
      errors.push(`${rel}: ${reason}`);
    }
  }

  // Check all relative href/src references resolve on disk (and anchors exist when in-page)
  for (const attrMatch of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const raw = attrMatch[1];
    if (/^(?:https?:|mailto:|tel:)/i.test(raw)) {
      if (raw.startsWith('http://')) {
        errors.push(`${rel}: insecure http:// URL "${raw}"`);
      }
      continue;
    }
    if (raw.startsWith('#')) {
      const id = raw.slice(1);
      const idRegex = new RegExp(`\\bid="${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`);
      if (!idRegex.test(html)) {
        errors.push(`${rel}: broken in-page anchor "${raw}"`);
      }
      continue;
    }
    const [filePart, hashPart] = raw.split('#');
    const targetPath = path.resolve(dir, filePart);
    if (!fs.existsSync(targetPath)) {
      errors.push(`${rel}: broken local reference "${raw}" -> ${path.relative(ROOT, targetPath)}`);
    } else if (hashPart) {
      const targetHtml = fs.readFileSync(targetPath, 'utf8');
      const idRegex = new RegExp(`\\bid="${hashPart.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`);
      if (!idRegex.test(targetHtml)) {
        errors.push(`${rel}: broken cross-page anchor "${raw}"`);
      }
    }
  }
}

for (const asset of ['assets/style.css', 'assets/site.js', 'assets/favicon.svg', 'robots.txt', 'sitemap.xml', '.nojekyll']) {
  if (!fs.existsSync(path.join(ROOT, asset))) {
    errors.push(`Missing required asset: ${asset}`);
  }
}

if (errors.length) {
  console.error('Portfolio verification failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log(`Verified ${PAGES.length} HTML pages, internal links, anchors, landmarks, and live metric consistency.`);
