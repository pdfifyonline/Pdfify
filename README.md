# PDFify Online

Free online PDF and document tools, live at **https://pdfify.online/**

PDFify is a static, browser-focused website. Tools run in the visitor's
browser using libraries such as PDF.js and pdf-lib, so ordinary PDF tools do
not upload or store user files on a server. There is no account system and no
backend application in this repository.

## Tools

### Organize PDF
- [Merge PDF](https://pdfify.online/merge-pdf/) — combine PDFs in your chosen order
- [Split PDF](https://pdfify.online/split-pdf/) — separate pages or page ranges
- [Remove Pages](https://pdfify.online/remove-pages/) — delete unwanted pages
- [Extract Pages](https://pdfify.online/extract-pages/) — save selected pages as a new PDF
- [Organize PDF](https://pdfify.online/organize-pdf/) — reorder, rotate or delete pages

### Optimize PDF
- [Compress PDF](https://pdfify.online/compress-pdf/) — reduce PDF file size
- [Repair PDF](https://pdfify.online/repair-pdf/) — try to fix damaged PDFs
- [Scan to PDF](https://pdfify.online/scan-pdf/) — scan paper documents to PDF
- [OCR PDF](https://pdfify.online/ocr-pdf/) — make scanned PDFs searchable

### Convert to PDF
- [JPG to PDF](https://pdfify.online/jpg-to-pdf/)
- [PNG to PDF](https://pdfify.online/png-to-pdf/)
- [Word to PDF](https://pdfify.online/word-to-pdf/)
- [HTML to PDF](https://pdfify.online/html-to-pdf/)
- [Text to Document](https://pdfify.online/text-to-document/)
- [Excel to PDF](https://pdfify.online/excel-to-pdf/)
- [PowerPoint to PDF](https://pdfify.online/powerpoint-to-pdf/)

### Convert from PDF
- [PDF to Word](https://pdfify.online/pdf-to-word/)
- [PDF to JPG](https://pdfify.online/pdf-to-jpg/)
- [PDF to PNG](https://pdfify.online/pdf-to-png/)
- [PDF to PowerPoint](https://pdfify.online/pdf-to-powerpoint/)
- [PDF to PDF/A](https://pdfify.online/pdf-to-pdfa/)
- [PDF to Excel](https://pdfify.online/pdf-to-excel/)
- [Copy PDF Text](https://pdfify.online/pdf-to-text/)
- [PDF to Markdown](https://pdfify.online/pdf-to-markdown/)

### Edit & Security
- [Edit PDF](https://pdfify.online/edit-pdf/)
- [Rotate PDF](https://pdfify.online/rotate-pdf/)
- [Crop PDF](https://pdfify.online/crop-pdf/)
- [Add Page Numbers](https://pdfify.online/add-page-numbers/)
- [Watermark PDF](https://pdfify.online/watermark-pdf/)
- [Sign PDF](https://pdfify.online/sign-pdf/)
- [Redact PDF](https://pdfify.online/redact-pdf/)
- [Unlock PDF](https://pdfify.online/unlock-pdf/)
- [Pro PDF Edit](https://pdfify.online/pro-pdf-edit/)
- [Protect PDF](https://pdfify.online/protect-pdf/)
- [Compare PDF](https://pdfify.online/compare-pdf/)
- [PDF Forms](https://pdfify.online/fill-pdf-form/)
- [Summarize PDF](https://pdfify.online/summarize-pdf/)
- [Direct PDF Editor](https://pdfify.online/pdf-editor-direct/)

### Developer & Documents
- [HTML Editor](https://pdfify.online/html-editor/)
- [Markdown Editor](https://pdfify.online/markdown-editor/)
- [XML Formatter](https://pdfify.online/xml-tools/)
- [JSON Formatter](https://pdfify.online/json-tools/)
- [Word Counter](https://pdfify.online/word-counter/)

### More
- [SEO Checker](https://pdfify.online/seo-checker/)
- [WiFi Tools](https://pdfify.online/wifi-tools/)
- [PDFify Image](https://pdfify.online/pdfify-image/)
- [Features](https://pdfify.online/features/) · [About](https://pdfify.online/about/) · [FAQ](https://pdfify.online/faq/) · [Contact](https://pdfify.online/contact/) · [Mobile App](https://pdfify.online/mobile-app/)
- [Privacy Policy](https://pdfify.online/privacy/) · [Terms of Service](https://pdfify.online/terms/) · [Security](https://pdfify.online/security/)

## Privacy

Most file processing happens locally in the visitor's browser. Files used in
ordinary PDF tools are not uploaded to a server. See the
[Privacy Policy](https://pdfify.online/privacy/) for details, including
analytics and third-party library requests.

## Repository structure

- `index.html` — main landing page and tool catalogue
- `*/index.html` — standalone tool or content pages (one folder per page)
- `config.js` — runtime frontend configuration (no credentials)
- `theme.js` — optional rotating accent/background palette; pages fall back
  to the original red-and-white theme if it is removed
- `manifest.webmanifest` — PWA metadata (installable web app)
- `sw.js` — network-first service worker and cache handling
- `sitemap.xml`, `robots.txt`, `llms.txt` — search/AI crawler files
- `workers/` — optional server-side worker utilities
- `*.pdf` — downloadable project guides

There is no frontend framework, package manifest, or build step. CSS and
JavaScript are embedded in each page's `index.html`.

## Deploying

The site is deployed with GitHub Pages from the `main` branch of
`pdfifyonline/Pdfify`, with the custom domain in `CNAME` (pdfify.online).
Pushing to `main` (or uploading files through the GitHub web UI) triggers a
Pages build and deployment, usually live within a few minutes. After adding
pages, update `sitemap.xml` and resubmit it in Google Search Console.

## Development rules

See `CLAUDE.md` for the full rules. In short:

- Preserve the static-site structure; keep CSS/JS embedded per page.
- Keep tools client-side when possible (PDF.js, pdf-lib); never upload or
  store user files on a server in ordinary PDF tools.
- Preserve SEO metadata, canonical URLs, PWA metadata, and responsive layouts.
- Do not add authentication, Supabase, server APIs, or secret credentials
  unless explicitly requested; keep login/signup/account UI removed.
- Avoid unnecessary new dependencies. Existing ones: PDF.js, pdf-lib,
  Font Awesome, Google Analytics.
- Keep palette/contrast logic in `theme.js`; preserve white tool surfaces
  and dark, readable text.
- Test desktop and mobile layouts, and upload/processing/download/error
  states, before deploying.
- When changing the service worker, update the cache name in `sw.js`.
- Remove files only when confirmed duplicate, orphaned, or deprecated.

## Contact

pdfify963@gmail.com · Al Amarat Al Mahaj 119, Muscat, Oman
