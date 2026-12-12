# CLAUDE.md

## Project overview

PDFify is a static, browser-focused PDF tools website deployed at `https://pdfify.online/`.
It uses plain HTML, CSS, and JavaScript. There is no frontend framework, package manifest,
build step, or backend application in this repository.

## Repository structure

- `index.html`: main landing page and tool catalogue.
- `*/index.html`: standalone tool or content pages.
- `config.js`: runtime frontend configuration. Authentication and API credentials are removed.
- `manifest.webmanifest`: PWA metadata.
- `sw.js`: network-first service worker and cache handling.
- `workers/`: optional server-side worker utilities.
- `*.pdf`: downloadable project guides and other repository assets.

## Development rules

- Preserve the existing static-site structure.
- Keep CSS and JavaScript embedded in the relevant `index.html` unless a shared file is clearly justified.
- Use relative or root-absolute paths consistent with GitHub Pages or the deployed domain.
- Do not add authentication, Supabase, server API, or secret credentials unless explicitly requested.
- Do not add duplicate `-backup`, `(1)`, or standalone copy folders.
- Keep tools client-side when possible. PDF processing uses browser libraries such as PDF.js and pdf-lib.
- Preserve SEO metadata, canonical URLs, PWA metadata, and responsive layouts in every tool page.
- Keep the login, signup, developer, API portal, and account UI removed unless explicitly restored.

## External dependencies

Avoid unnecessary new dependencies. Existing browser dependencies may include:

- PDF.js
- pdf-lib
- Font Awesome
- Google Analytics

## Design (clean, HD-crisp)

- Fixed original red theme: primary `#c62828`, hover `#a31515`, theme-color
  `#c62828`. The rotating theme-color feature was removed on 2026-12-13 at
  the owner's request. Do not re-add `theme.js` or any rotating palette.
- White sticky header; logo is "PDFify" in dark bold text followed by our own
  plain inline-SVG red heart (vector, retina-sharp; no raster logo, no
  folded-corner heart artwork).
- Light warm off-white/pale-pink page background (`#fdf6f5`), white cards
  with soft shadow and 16px radius, red square icon tiles with white glyphs,
  dark active category pill, pill search box. Homepage grid: 1 column
  mobile, 2 columns >=700px, 3 columns >=1024px (max width 1180px).
- Crisp type: system font stack, antialiased, tight heading letter-spacing,
  strong contrast, clean spacing, no muddy gradients/heavy shadows.
- The shared design overrides live in each page's `<style id="pdfify-design">`
  block; keep new pages consistent with it. Homepage title, H1 and bio text
  are the owner's originals — do not change them without asking.

## SEO tags (every page)

- Exactly one each: title, meta description, canonical, robots
  `index, follow, max-image-preview:large`, theme-color `#c62828`.
- Open Graph (type website, site_name "PDFify Online", title, description,
  url = canonical, image `https://pdfify.online/icon-512.png`) and Twitter
  `summary_large_image` card with title/description/image.
- JSON-LD: homepage WebSite + Organization; tool pages WebApplication
  (free offer, no ratings) + BreadcrumbList; info pages WebPage +
  BreadcrumbList; FAQPage only from real on-page FAQ Q&As. No fake
  ratings/reviews/prices. Escape `<` as `\u003c` inside JSON-LD.
- Every navigational link must be a crawlable `<a href="/path/">`;
  no empty/`javascript:`/onclick-only navigation.

## Speed

- Font Awesome loads non-render-blocking (preload + onload swap, noscript
  fallback) with preconnect to cdnjs; preconnect to any other CDN origin a
  page actually uses (googletagmanager, jsdelivr, unpkg). GA stays async.
- Keep homepage lean: no dead CSS, lazy-load below-fold images with
  width set. Baseline 2026-12-13: PageSpeed mobile Performance 98,
  desktop 100, SEO 92 — do not regress below 98 mobile.

## Working with pages

- Before editing a tool page, inspect nearby pages for the shared header, footer, drawer, styles,
  and download patterns.
- Test desktop and mobile layouts.
- Verify file upload, processing, download, and error states.
- Never upload or store user files to a server in ordinary PDF tools.
- When changing a service worker, update the cache name in `sw.js` appropriately.

## Cleanup policy

- Remove files and folders only when they are confirmed duplicate, orphaned, or explicitly deprecated.
- Preserve active tool folders, the main landing page, PWA assets, and deployment configuration.
- Run a local link and HTML reference check before removing a folder.
