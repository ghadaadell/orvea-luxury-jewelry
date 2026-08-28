# ORVÉA

A luxury jewelry storefront and administrative console, built with inspectable HTML, CSS and JavaScript. Nineteen static pages, locally bundled imagery and fonts, and a Vite production build.

## Run locally

Use Node.js 24 LTS and npm. Install from this folder, not from the original university project.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite, including `/orvea-luxury-jewelry/`. Do not open the HTML files directly with `file://`.

```sh
npm test
npm run build
npm run verify:build
npm run preview
```

The first installation needs internet access. The built website's images, fonts, scripts, styles and video are local; it has no external visual-asset dependency. This is not an offline-installable PWA.

## Features

- Distinct New, Jewelry, Collections, Gifts and Maison navigation; responsive mega menus and mobile drawers.
- Catalog filters, sorting, search, product details, sizing, image zoom, saved pieces and shopping bag.
- Demonstration checkout, account, reset-password, contact and newsletter forms.
- Admin dashboard, product editor, archive/restore, inventory, order detail and CSV export.
- Keyboard navigation, visible focus, reduced-motion handling and viewport-aware film playback.

## Project structure

`index.html` is the Home page. Other customer pages sit beside it; five console pages are in `admin/`. Shared and page-specific code is in `js/`, `css/` and `data/`. Runtime media is in `assets/`. Verification scripts are in `scripts/`.

See [GITHUB-READY-FILE-TREE.txt](GITHUB-READY-FILE-TREE.txt) for the complete upload inventory, [GITHUB-CLEANUP-REPORT.md](GITHUB-CLEANUP-REPORT.md) for changes and QA, and [ASSET_SOURCES.md](ASSET_SOURCES.md) for attribution and publication caveats.

## GitHub Pages

1. Create a repository named **`orvea-luxury-jewelry`**.
2. Upload **the contents of this folder to the repository root**. `package.json`, `index.html` and `.github/` must be at the root, not inside another `ORVEA-GITHUB-READY` directory. Include the hidden `.github/` folder and `.gitignore`.
3. Use the `main` branch. In **Settings → Pages → Build and deployment**, select **GitHub Actions**.
4. The included workflow installs, verifies, builds and deploys `dist/`. A push to `main` or a manual workflow run starts it.

Expected URL: `https://<username>.github.io/orvea-luxury-jewelry/`. The deployment base is set once in `vite.config.js`; JavaScript navigation uses the shared base-path helper. If you rename the repository, update that base and the corresponding verification expectations.

Do not upload `node_modules/`, `dist/`, the original master project, or academic/design/QA directories. They are not included in this handoff. The workflow has been checked locally, but no GitHub upload, remote workflow run or publication was performed.

## Prototype boundaries

This is an **academic frontend prototype**, not a production commerce service. Prices, clients and orders are fictional. There is no backend, secure authentication, payment processing, email delivery or supplier integration. Admin pages are publicly accessible demonstrations, not protected administration.

Saved pieces, bag contents and the console's demonstration catalog use browser-local storage. Admin product edits are local to the console; they do not update the static storefront catalog. Checkout does not create a backend order or transmit entered personal data. Use test data only; never enter real passwords or payment details.

Before public use, confirm rights for the user-supplied Salon portraits described in `ASSET_SOURCES.md`. No blanket commercial license is asserted for the imagery or the project.
