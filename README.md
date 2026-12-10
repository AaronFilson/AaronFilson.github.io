# AaronFilson.github.io

Personal engineering portfolio and architectural case studies for **Aaron Filson** ([aaronfilson.github.io](https://aaronfilson.github.io)).

## Design & Structure

Built with zero runtime dependencies (semantic HTML, WCAG 2.2 AAA light & dark CSS with pre-paint theme restoration, and progressive enhancement JS) so it stays fast, accessible, and maintenance-free:

- [`index.html`](index.html) — Overview, commercial SaaS experience (Buyers Edge Platform), filterable flagship systems, AI agent guardrails, and technical stack
- [`case-studies/glazecalc.html`](case-studies/glazecalc.html) — *Reviving a 2017 Glaze Calculator — and Directing Coding Agents Without Trusting the Author*
- [`case-studies/studiomanager-architecture.html`](case-studies/studiomanager-architecture.html) — *Designing Multi-Tenant Financial & AI-Assisted Operations SaaS in Java 25 and Spring Modulith*
- [`assets/style.css`](assets/style.css) & [`assets/site.js`](assets/site.js) — Responsive Pacific Northwest *"Fir & Slate"* theme (320px phone through desktop + `@media print`)
- [`scripts/verify-site.mjs`](scripts/verify-site.mjs) — Automated CI gate checking HTML landmarks, canonical/Open Graph/JSON-LD metadata, relative asset & anchor integrity, pinned GitHub Action SHAs, and portfolio metric consistency

## Local Preview & Verification

```bash
node scripts/verify-site.mjs
npx --yes serve .
```
