# ORVÉA — GitHub-ready cleanup report

Completed: 29 August 2026. Scope: an independent, local-only website source package. No upload, push, publication, Figma access or new image generation was performed.

## 1. Handoff and preservation

- **Upload folder:** `/Users/mohamedramadan/Desktop/ORVEA-GITHUB-READY`
- **Preserved master:** `/Users/mohamedramadan/Desktop/final ghada ` (the original folder name ends in a space).
- A pre-copy file inventory and dependency trace covered the master. SHA-256 verification of all **1,312 inventoried files** found **zero changed or missing files** after the work. `.git/` and `node_modules/` were classified as directory-level working state, not copied or altered.
- Existing uncommitted changes were retained. No reset, revert, checkout, commit or deletion was applied to the master.
- The master already contained the completed ORVÉA design, final AI product/category/editorial images, restored four original Salon portraits and the current menu implementation. These were preserved rather than recreated.
- The clean package contains **90 files**, including 19 HTML pages, 31 runtime media/font files and the requested documentation. All 31 retained runtime assets match the master's bytes exactly.

The full upload inventory is [GITHUB-READY-FILE-TREE.txt](GITHUB-READY-FILE-TREE.txt). Upload its entire folder contents, including hidden `.github/` and `.gitignore`, to the repository root.

## 2. File audit and exclusions

The original dependency trace found 77 reachable source/runtime files and no missing references. One reachable but unused font face was subsequently verified and excluded. Every inventoried master file was classified; no unknown files remained unresolved. Original classification totals, including two directory-level records:

| Classification | Records | Decision |
| --- | ---: | --- |
| Required source code | 45 | Copy; preserve all customer/admin entry points |
| Required runtime assets | 32 | Keep 31; unused Bodoni 500 excluded after CSS and rendered-font checks |
| Required build configuration | 3 | Adapt package, lockfile and Vite config in the copy |
| Original deployment configuration | 4 | Replace original deployment setup with GitHub Pages setup |
| Academic-only | 266 | Preserve in master; exclude from website copy |
| Development-only | 266 | Exclude tools, browser working state and dependencies |
| Generated | 628 | Exclude build, screenshot and QA outputs |
| Unused assets | 52 | Exclude after reference tracing |
| Optional documentation | 18 | Replace with focused website handoff documentation |

Key exclusions and reasons:

| Original path/group | Reason |
| --- | --- |
| `01-WEBSITE/` | Contains a documentation pointer to the root website, not a second runtime implementation |
| Other numbered academic deliverable directories | Research, personas, wireframes, design systems and submission material; not runtime dependencies |
| `FIGMA-IMPORT/`, `FIGMA-IMPORT-GUIDE.md` and related handoff files | External design handoff, not website runtime; master preserved |
| `wireframes.html`, `style-guide.html`, `mockup.html`, `css/presentation.css` | Academic presentation pages/styles, not part of the 19 website routes |
| `qa/`, `output/`, `outputs/`, `work/`, `.playwright-cli/` | Local testing, screenshot and generated-artifact working files |
| `dist/` | Recreated by `npm run build`; not source |
| `node_modules/`, `.git/`, `.DS_Store` | Installed dependencies, original repository metadata and OS state |
| `.openai/`, `server/`, original `scripts/postbuild.mjs` | Original Sites/Cloudflare wrapper; no client code depends on it; not needed on GitHub Pages |
| `public/jolary-social-preview.png` | No current page metadata, CSS or JavaScript reference; no unused public directory retained |
| Old Pexels product/editorial JPGs, unused alternative AI Salon images | Replaced before this task and unreferenced by current runtime |
| Full-resolution PNG masters, generation manifests, smoke/marble/palette references | Production already uses the final local WebP/JPG assets or code-rendered mist |
| `assets/fonts/bodoni-moda-500.ttf` | No rendered 500-weight Bodoni usage across the 19 routes; 400 is retained |
| Original report/export/asset-generation scripts | Not needed to run/build/deploy this package; two focused verification scripts replace them |

No `app/` runtime directory was required by the traced implementation. No required file was discarded based solely on its name. This package includes no academic reports, Figma exports, screenshot archive, unused duplicate asset set, installed dependency directory or prebuilt distribution directory.

## 3. Source and dependency cleanup

### HTML and JavaScript

- Preserved ordinary, editable multi-page HTML. Home still contains inspectable title, headings, paragraphs, images, video, buttons and layout containers; the CSS remains separate and readable.
- Formatted the existing HTML/CSS/JS consistently without changing the completed page hierarchy.
- Added one small `js/paths.js` helper based on Vite's `BASE_URL`. Dynamic storefront/admin links and redirects now remain inside `/orvea-luxury-jewelry/`. Static HTML navigation uses relative paths.
- Updated saved default-image migration to recognize repository-prefixed build paths without discarding custom image paths, stock or catalog edits.
- Added explicit input/button types, encoded raw ampersands, corrected address autocomplete and gave checkout progress a named navigation wrapper.
- Made the closed product lightbox inert, restored interactivity only while open and retained keyboard focus restoration. Its initial image now has a valid local `src`.
- Every original JavaScript module was found reachable. No entire module was falsely classified as dead code; no runtime feature was removed.
- Removed no-op `button--light` classes. Kept informative migration and accessibility comments; removed obsolete styling/process comments. No `console.log`, `console.debug`, `console.table`, `debugger`, TODO or FIXME debugging residue is shipped in runtime code. Verification scripts intentionally print their test results.

### CSS

- Removed unused design-guide selectors: swatch/guide/component-demo blocks and obsolete swatch media rules. Retained `.style-section` because Policies uses it.
- Removed duplicate product-media spacing and redundant narrow-screen hero signature hiding.
- Removed three unnecessary `!important` declarations; retained the intentional reduced-motion overrides.
- Consolidated equivalent border and Salon color values through existing tokens without changing their visual values.
- Removed 18 unused tokens: `--orvea-deep-purple`, `--orvea-purple-black`, `--orvea-muted-purple`, `--orvea-dark-gold`, `--surface-material`, `--surface-plum`, `--accent-material`, `--customer-border-strong`, `--color-deep-brown`, `--color-warm-paper`, `--color-champagne`, `--color-taupe`, `--space-1`, `--space-2`, `--space-3`, `--space-4`, `--space-11`, `--container-wide`.
- Retained pure-black architecture, scoped ivory category/service sections, restrained gold, right-side Salon purple, product imagery, spacing and mobile layouts. This was cleanup, not a redesign.

### Dependencies

- Removed the sole unused direct package **`@openai/sites-vite-plugin`** (`^0.1.0 || ^0.2.0`). No other direct dependency was removed.
- Updated **Vite 8.0.13 → 8.0.16**, the patch addressing the applicable [Vite security advisory](https://github.com/vitejs/vite/security/advisories/GHSA-fx2h-pf6j-xcff). Regenerated the npm lockfile and refreshed the affected esbuild resolution. This is not an unbounded major-version upgrade.
- Final project: zero runtime npm dependencies; Vite is the only direct development dependency.
- Formatting and HTML-validation tools were used for the audit but were not added to project dependencies.
- `npm ci` succeeds independently. Final full `npm audit` reports **0 known vulnerabilities** as of this audit. This is a point-in-time dependency check, not a security certification.

## 4. Performance and menu verification

### Film and visual loading

The original video reached `readyState: 4` while still over 3,000 pixels below the viewport. The clean copy uses `preload="none"` and an intersection observer: it remains at `readyState: 0` before viewing, starts as it enters view and pauses offscreen or when the document is hidden. Manual pause is remembered; reduced-motion preferences disable automatic playback. The visible Play/Pause control is retained.

Browser checks confirmed initial deferred loading, in-view playback with advancing time, offscreen pause and manual Play/Pause. The video remains the original local 4,008,963-byte MP4. No quality-degrading recompression was performed.

Images retain their existing local optimized formats, dimensions, lazy loading and hero priority. The 44,840-byte unused font is not in the build. Decorative mist remains a bounded, deterministic, viewport-deferred paint, not a continuous animation loop. No new glow, glassmorphism, parallax or animation library was introduced.

Visual scrolling, responsive navigation and form interactions completed without a freeze. This is a local rendered audit, not a Lighthouse score, low-end-device benchmark or measured Core Web Vitals certification.

### Mega menu

The previously corrected menu was retained. Real pointer traversal was checked for all five primary categories, including trigger → panel boundary → panel content. Only the intended panel remained open. Header and main positions did not change during transitions; the panel overlaps the header edge by 2 pixels. The desktop header remained 88 pixels tall after becoming sticky.

ArrowDown enters the menu, Escape closes it and restores trigger focus. Mobile and admin drawer focus loops and Escape restoration also passed. No additional menu rewrite was needed.

The destinations remain distinct: New (4 pieces), Jewelry (10), Collections (collection stories), Gifts (7-piece edit), and The Maison (house story), each with the correct active navigation state.

## 5. Verification results

Tests ran from **the clean copy**, served at `http://127.0.0.1:4178/orvea-luxury-jewelry/`, not from the master or a live deployment. The final production output was checked again after all source corrections.

The test suite, production build and build-reference checks were also repeated successfully with **Node.js 24.20.0**, matching the workflow's Node 24 major version. These local checks ran on macOS; no remote Ubuntu runner was started.

| Check | Result |
| --- | --- |
| Independent `npm ci` | Pass |
| `npm test` | **30/30 pass**; source, routes, data, migration, CSV, mist, film, lightbox and color checks |
| `npm run build` | Pass; Vite 8.0.16; all 19 entries, no missing-asset warnings |
| `npm run verify:build` | Pass; **200 local references**, zero missing; **71 output files / 7,537,872 bytes** |
| Full `npm audit` | Zero known vulnerabilities |
| HTML validation | All 19 source pages pass recommended semantic checks; only doctype capitalization and void-tag slash style rules disabled to match formatting |
| Workflow | YAML parses; jobs, dependencies, permissions, artifact path, commands and official action major versions reviewed |
| Browser console | Zero errors or warnings in the final browsing checks |
| Asset integrity | 31/31 retained runtime assets byte-identical to master |
| Master preservation | 1,312/1,312 original file hashes unchanged |

### Routes and breakpoints

Each route below was opened at **1440, 1280, 768, 390 and 360 CSS pixels**. Actual viewport width was read back. All **95 combinations** passed title/heading rendering, zero page-level horizontal overflow, loaded-image error checks and form-label checks. Admin tables may scroll within their own container; they do not widen the page.

| Customer routes | Admin routes |
| --- | --- |
| `index.html`, `shop.html`, `collections.html`, `product.html` | `admin/index.html` |
| `cart.html`, `checkout.html`, `wishlist.html`, `search.html` | `admin/products.html` |
| `login.html`, `register.html`, `reset-password.html` | `admin/orders.html` |
| `about.html`, `contact.html`, `policies.html` | `admin/customers.html`, `admin/inventory.html` |

Screenshots were inspected for the Home hero, signatures, category gallery, film/Salon transition, restored Salon portraits, services, Maison, mobile Shop, tablet product/cart, mobile account feedback and mobile inventory. Follow-up screenshots were reviewed after corrections. Images and the completed layout were preserved. Screenshot working files are not part of the upload package.

### Functional regression

- Five distinct primary routes, active states, pointer menus, keyboard menus, mobile navigation and admin navigation: pass.
- Shop category filter: Rings returns four pieces. Price Low–High ordering: Maison Signet → Luna → Celeste band → Éternité: pass.
- Search: Celeste returns three results; a nonexistent query gives the intended empty state: pass.
- Wishlist add, cross-page persistence, removal and empty-state handling: pass.
- Product gallery/zoom opens a loaded local image, traps focus and restores the trigger on Escape: pass.
- Visible size selection and arrow-key sizing: pass. Size 52 is carried into the bag.
- Cart quantity 1 → 2 → 1 updates $5,900 → $11,800 → $5,900; removal restores the empty bag: pass.
- Empty checkout, required-field validation, populated order summary and synthetic order confirmation: pass. No payment or personal data transmission occurred.
- Login invalid/valid states, password visibility, registration, reset request, contact and newsletter simulation: pass.
- Admin product create, edit, low-stock status, archive and restore: pass. Synthetic verification product was left archived in this isolated local browser, not in source data.
- Inventory excludes archived products and generates the demonstration stock-order message: pass.
- Order search, Delivered filter, detail dialog and all-orders CSV action: pass. CSV escaping/formula neutralization also passes unit tests.
- Customer directory and all admin data tables render: pass.

### Accessibility scope

Named inputs, keyboard focus, menu/drawer Escape handling, modal focus restoration and source semantics were checked. Thirteen primary foreground/background token pairs exceed the 4.5:1 normal-text threshold. Reduced-motion guards remain in CSS and video code. This is a focused audit, not a full WCAG conformance claim, assistive-technology certification or cross-browser/device certification.

## 6. GitHub Pages readiness

The single Vite base is **`/orvea-luxury-jewelry/`**, consistent with [Vite's project Pages guidance](https://vite.dev/guide/static-deploy.html#github-pages). Nested admin routes, query parameters, local font/media references and runtime navigation were tested under that prefix.

`.github/workflows/deploy.yml` uses checkout/setup-node, Node 24, npm's lockfile install, source tests, Vite build, build-reference verification, Pages configuration, artifact upload and Pages deployment. Its `needs`, `pages: write`, `id-token: write` and `github-pages` environment follow [GitHub's custom-workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

**Local build and workflow validation pass. A remote GitHub Actions run has not been performed**, because no upload/push/publication was authorized. Enable Pages → GitHub Actions after uploading to a repository named `orvea-luxury-jewelry` on `main`. GitHub permissions and repository settings are prerequisites for the first remote deployment.

This remains a frontend prototype: no backend, secure admin authorization, real checkout or email delivery. Confirm the four supplied Salon photographs' publication rights before public use; see [ASSET_SOURCES.md](ASSET_SOURCES.md).

## 7. Exactly what to upload

Upload **all contents of `/Users/mohamedramadan/Desktop/ORVEA-GITHUB-READY`** to the GitHub repository root, including `.github/` and `.gitignore`. Do not upload the enclosing folder as another nested directory, and do not upload the preserved master. No file selection or manual deletion from this clean handoff is required.

The installed dependencies and verified distribution were used only for QA and moved out of the delivery folder afterward. They remain recoverable in the local temporary audit workspace; source installation/build commands recreate them. No original project content was removed.
