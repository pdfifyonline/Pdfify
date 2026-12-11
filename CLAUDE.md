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

## Dynamic color theme

- The optional rotating accent/background palette is isolated in the root `theme.js`.
- Active pages load that file from the document head; keep palette and contrast logic there rather than duplicating it in page styles.
- If `theme.js` is removed, each page falls back to its original embedded red-and-white theme.
- Preserve the white tool surfaces and dark text; palette colors must keep readable contrast.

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
