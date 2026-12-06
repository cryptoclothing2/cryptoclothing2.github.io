# www.dali-ai.co.uk

Static site served by GitHub Pages from the `main` branch (custom domain in `CNAME`).

## How it is built
- `data/products.json` holds every product: name, status (`live`, `in-development`, `future`), copy, features, links and optional pricing.
- `data/site.json` holds navigation, the Book & Pay flow, platforms, roadmap and redirects for old homepage anchors.
- `node scripts/build.mjs` writes `index.html`, `products/`, `pricing/`, `company/`, `404.html`, `sitemap.xml` and `assets/generated.css`.
- Styles: `assets/site.css` (base layout), `assets/dali-design-system.css` (shared DALI design system tokens and components, reusable on pay.dali-ai.co.uk), `assets/web3.css` (www palette bridge and homepage sections). Script: `assets/site.js` (progressive enhancement only).
- The homepage body lives in `scripts/home-web3.mjs`.

To add a product, add an entry to `data/products.json`, run `node scripts/build.mjs`, commit the data and the generated pages.

## Checks
- `node scripts/build.mjs --check` fails if pages are out of date with the data.
- `node scripts/content-check.mjs` fails on em or en dashes, double or spaced hyphens used as dashes, "coming soon", AI-sounding phrases, US spellings, regulatory, endorsement or app store claims, and "Ltd" or company number claims.
- Enable the pre-commit hook once per clone: `git config core.hooksPath .githooks`.
- `node scripts/web3-check.mjs` fails on banned customer words, dashes, cliche phrases, crypto promotion wording and broken internal links or anchors.
- `.github/workflows/site-checks.yml` runs these checks plus a British English spell check on every push and pull request.
