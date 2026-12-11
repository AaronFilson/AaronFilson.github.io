// Static verification suite for AaronFilson.github.io:
// checks HTML pages for required accessibility landmarks, canonical/Open Graph/JSON-LD metadata,
// local asset & internal link integrity, sitemap coverage, pinned CI Action SHAs, and portfolio metrics.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SITE_ORIGIN = 'https://aaronfilson.github.io';
const PAGES = [
  'index.html',
  'case-studies/glazecalc.html',
  'case-studies/studiomanager-architecture.html'
];

const FORBIDDEN_PATTERNS = [
  { pattern: /\b57\s+(?:live\s+)?languages\b/i, reason: 'Stale Glazecalc language count (expected 105)' },
  { pattern: /11,500\s+SSG/i, reason: 'Stale Glazecalc SSG page count (expected 24,400+)' },
  { pattern: /3,950\+\s+tests/i, reason: 'Stale Glazecalc test count (expected 4,450+)' },
  { pattern: /7-tier/i, reason: 'Stale pre-pivot DCI Tailor geostatistics claim' },
  { pattern: /\bSpring Boot 4\.1\b/i, reason: 'Stale Studio Manager Spring Boot version (expected 4.2)' },
  { pattern: /\bNext\.js 15\b/i, reason: 'Stale Kilnscrub Next.js version (expected 16)' },
  { pattern: /\b26\s+(?:ADRs|Architecture Decision Records)\b/i, reason: 'Stale Studio Manager ADR count (expected 27)' },
  { pattern: /\b57\+\s+ADRs\b/i, reason: 'Understated total ADR count across flagship repos (expected 110+)' }
];

const errors = [];
const titles = new Set();
const sitemapXml = fs.existsSync(path.join(ROOT, 'sitemap.xml'))
  ? fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8')
  : '';

for (const rel of PAGES) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) {
    errors.push(`Missing expected page: ${rel}`);
    continue;
  }
  const html = fs.readFileSync(full, 'utf8');
  const dir = path.dirname(full);
  const expectedUrl = rel === 'index.html' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}/${rel}`;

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
  if (!html.includes(`<link rel="canonical" href="${expectedUrl}">`)) {
    errors.push(`${rel}: canonical link must equal "${expectedUrl}"`);
  }
  if (!html.includes(`<meta property="og:url" content="${expectedUrl}">`)) {
    errors.push(`${rel}: og:url must equal "${expectedUrl}"`);
  }
  for (const ogProp of ['og:type', 'og:site_name', 'og:title', 'og:description', 'og:image', 'og:image:alt']) {
    const ogRegex = new RegExp(`<meta\\s+property="${ogProp}"\\s+content="([^"]+)"`, 'i');
    const match = html.match(ogRegex);
    if (!match) {
      errors.push(`${rel}: missing <meta property="${ogProp}">`);
    } else if (ogProp === 'og:image') {
      if (!match[1].startsWith(`${SITE_ORIGIN}/`)) {
        errors.push(`${rel}: og:image must use absolute ${SITE_ORIGIN}/ URL`);
      } else {
        const imgRel = match[1].slice(`${SITE_ORIGIN}/`.length);
        if (!fs.existsSync(path.join(ROOT, imgRel))) {
          errors.push(`${rel}: og:image target does not exist on disk (${imgRel})`);
        }
      }
    }
  }

  // Validate JSON-LD structured data blocks
  const jsonLdBlocks = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  if (jsonLdBlocks.length === 0) {
    errors.push(`${rel}: missing application/ld+json structured data`);
  }
  for (const block of jsonLdBlocks) {
    try {
      const parsed = JSON.parse(block[1]);
      if (!parsed['@context'] || !parsed['@type']) {
        errors.push(`${rel}: JSON-LD missing @context or @type`);
      }
    } catch (err) {
      errors.push(`${rel}: invalid JSON-LD (${err.message})`);
    }
  }

  if (!sitemapXml.includes(`<loc>${expectedUrl}</loc>`)) {
    errors.push(`${rel}: missing <loc>${expectedUrl}</loc> in sitemap.xml`);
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

  // Verify every <img> carries descriptive alt text and explicit numeric width/height (CLS = 0)
  for (const imgMatch of html.matchAll(/<img\b([^>]*)>/gi)) {
    const attrs = imgMatch[1];
    const altMatch = attrs.match(/\balt="([^"]*)"/i);
    const widthMatch = attrs.match(/\bwidth="(\d+)"/i);
    const heightMatch = attrs.match(/\bheight="(\d+)"/i);
    if (!altMatch || altMatch[1].trim().length < 15) {
      errors.push(`${rel}: <img> missing descriptive alt (>= 15 chars)`);
    }
    if (!widthMatch || Number(widthMatch[1]) <= 0 || !heightMatch || Number(heightMatch[1]) <= 0) {
      errors.push(`${rel}: <img> missing explicit positive integer width/height attributes`);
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

for (const asset of [
  'assets/style.css',
  'assets/site.js',
  'assets/favicon.svg',
  'assets/og-image.png',
  'robots.txt',
  'sitemap.xml',
  '.nojekyll'
]) {
  if (!fs.existsSync(path.join(ROOT, asset))) {
    errors.push(`Missing required asset: ${asset}`);
  }
}

// Verify GitHub Actions stay pinned to full 40-character commit SHAs
const workflowPath = path.join(ROOT, '.github', 'workflows', 'ci.yml');
if (!fs.existsSync(workflowPath)) {
  errors.push('Missing .github/workflows/ci.yml');
} else {
  const wf = fs.readFileSync(workflowPath, 'utf8');
  for (const match of wf.matchAll(/^\s*-?\s*uses:\s*([^\s#]+)/gm)) {
    const ref = match[1];
    if (!/@[0-9a-f]{40}$/.test(ref)) {
      errors.push(`.github/workflows/ci.yml: unpinned GitHub Action "${ref}" (expected 40-char commit SHA)`);
    }
  }
}

if (errors.length) {
  console.error('Portfolio verification failed:\n' + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}

console.log(`Verified ${PAGES.length} HTML pages, Open Graph & JSON-LD metadata, internal links, landmarks, pinned CI SHAs, and metric consistency.`);
