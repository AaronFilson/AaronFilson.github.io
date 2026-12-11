# Portfolio Next-Wave Plan (`aaronfilson.github.io`)

## Goal

Turn `https://aaronfilson.github.io` from a strong text-first architectural hub into an unmistakable
senior engineering showcase by:
1. Embedding crisp visual proof from **Studio Manager** (`PR #75` screenshots + Dual-UI / A/B Lab
   story) and **Glazecalc** directly into the case-study articles with zero CLS or contrast loss.
2. Publishing a third, **non-ceramics B2B architecture case study** spotlighting multi-vendor POS
   normalization and double-entry financial reconciliation at 4,000+-location commercial scale.
3. Surfacing external upstream open-source contributions and flipping the GitHub profile sidebar
   `Website` field to `https://aaronfilson.github.io`.

---

## Phase 1 — Visual Evidence & Dual-UI Story in Existing Case Studies

### 1.1 Curated Screenshots to Vendor under `assets/images/`
Keep page weight fast (`< 350 KB` per article) by optimizing PNG/WebP assets and always setting
explicit numeric `width` and `height` attributes (`CLS = 0`):

- **For `case-studies/studiomanager-architecture.html`:**
  1. `assets/images/sm-invoice-compare-b.png` (from `studiomanager/docs/screenshots/invoice-compare-readers-b.png`, `1440×900`):
     - Place in **Section 4 (Human-in-the-Loop MCP & Multi-Provider Invoice Evals)**.
     - Caption highlights the deterministic accounting invariant catching Azure Document
       Intelligence's missing `$35.00` pallet freight line alongside side-by-side latency (`1.6 s`–`3.2 s`)
       and per-page cost (`$0.0084`–`$0.0100`).
  2. `assets/images/sm-assistant-suggestions-b.png` (from `studiomanager/docs/screenshots/assistant-suggestions-b.png`, `1440×900`):
     - Place in **Section 4** right below the propose-and-approve MCP OAuth 2.1 bullets (`Claude
       Desktop (MCP OAuth 2.1)` par-level reorder & maintenance proposals awaiting `Approve` / `Reject`).
  3. `assets/images/sm-ab-lab.png` and/or `assets/images/sm-pieces-b.png` (`1440×900`):
     - Add **Section 5: Dual-Persona UI (`Classic A` vs. `Workbench B`) & Zero-Tracker A/B Lab**
       (shifting Cloud Delivery to Section 6), explaining how occasional studio members and
       high-throughput floor staff share one route tree, RBAC model, and live TanStack Query cache
       measured via `localStorage` task completion counts with zero third-party tracking SDKs.
- **For `case-studies/glazecalc.html`:**
  1. `assets/images/glazecalc-calculator-dark.png` (from `glazecalc/docs/images/calculator-dark.png`):
     - Place in **Section 2**, showing Bernard Leach's 4321 celadon recipe, live unity molecular
       formula, and silica-to-alumina ratio.

### 1.2 CSS & Accessibility Rules (`assets/style.css` + `scripts/verify-site.mjs`)
- Add `.article-figure` styling in `assets/style.css`:
  - `margin: 1.6rem 0; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); overflow: hidden; box-shadow: var(--shadow);`
  - `img { display: block; width: 100%; height: auto; }`
  - `figcaption { padding: 0.7rem 1rem; font-size: 0.88rem; color: var(--muted); border-top: 1px solid var(--line); background: var(--surface-subtle); }`
  - In `@media print`, ensure `break-inside: avoid` and crisp borders.
- Extend `scripts/verify-site.mjs`:
  - Verify every `<img>` tag across `PAGES` carries a non-empty `alt` attribute (`>= 15` chars) and
    explicit positive integer `width` and `height` attributes.
  - Once Studio Manager's zero-signup `?demo=1` sandbox ships (Studio Manager Plan 27), update
    Studio Manager's **Live App** links to deep-link directly into the interactive demo (or add a
    distinct `Try Live Demo` link).

---

## Phase 2 — Non-Ceramics B2B Data Architecture Case Study

### Why This Matters
Every open-source flagship repo currently lives in the ceramics domain. Adding one NDA-safe,
first-principles B2B system-design article directly connects your commercial **Buyers Edge Platform
(`Back Office`)** headline (*~25 POS integrations → accounting-ready views for 4,000+ restaurants*)
to how you design data platforms for remote FinTech, SaaS, and Data Engineering teams.

### New Page: `case-studies/pos-to-accounting-data-modeling.html`
- **Scope (strictly architectural patterns & public domain knowledge — zero proprietary details):**
  1. **The Multi-POS Normalization Problem:** Why raw point-of-sale payloads fail accounting teams
     (25+ vendor schemas, mutable open checks vs. closed business days, split tenders, tip
     adjustments, tax-inclusive vs. tax-exclusive items, comp/void reversals, and late backfills).
  2. **Adapter Boundary vs. Canonical Financial Model:** Isolating vendor quirks inside stateless
     ingestion adapters while enforcing a strict canonical domain model downstream.
  3. **Business-Day Cutoffs, Idempotency & Late Amendments:** Handling `04:00` local-time closeouts
     across time zones, natural vs. synthetic idempotency keys, and immutable delta/adjustment entries
     instead of silent historical overwrites.
  4. **Reconciliation Invariants That Refuse Unbalanced Feeds:** Tying conceptual reconciliation checks
     (`Net Sales + Tax + Tips + Gift Card Liability == Tenders + Over/Short`) to runnable open-source
     examples in [`studiomanager`](https://github.com/AaronFilson/studiomanager) (PostgreSQL
     double-entry constraints, `jqwik` property-based shrinking tests, and transactional outbox
     delivery).
- **Wiring:**
  - Add as a 3rd card in `#case-studies` on `index.html`.
  - Register in `PAGES` inside `scripts/verify-site.mjs` and add `<url>` entry in `sitemap.xml`
    (with `TechArticle` JSON-LD and Open Graph tags).

---

## Phase 3 — External OSS Proof & GitHub Profile Routing

1. **Flip GitHub Profile `Website` URL:**
   - Update `github.com/AaronFilson` profile settings (`Website` field) from
     `https://glazecalcapp.com` to `https://aaronfilson.github.io` (or run
     `gh api -X PATCH /user -f blog="https://aaronfilson.github.io"`).
2. **Selected Upstream Open-Source Contributions (`index.html`):**
   - As 2–4 PRs merge in external non-ceramics repositories (e.g., `catalyst-cooperative/pudl`,
     `spring-projects/spring-modulith`, official MCP Java/TypeScript SDKs, or `tauri-apps/tauri`),
     add a concise **Upstream Open Source** panel between *Experience* and *Flagship Systems* linking
     the merged PRs and summarizing the constraint solved in each maintainer's codebase.

---

## Verification Gate Before Every Push

```bash
node scripts/verify-site.mjs
```
