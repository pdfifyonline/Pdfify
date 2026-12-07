SEO tools bundle (61 checks)
- seo-checker/          : the SEO page (paste-HTML checks, keyword tools, all 61 listed)
- workers/seo-live-checker.js : Cloudflare Worker for the 34 live checks
- seo-tools.json        : full list with status

Deploy the Worker (free plan is enough):
1. Log in to dash.cloudflare.com, open Workers & Pages, click Create, then Create Worker.
2. Give it a name (for example pdfify-seo), click Deploy.
3. Click Edit code, delete the sample code, paste workers/seo-live-checker.js, click Deploy.
4. Open the Worker settings > Variables, add ALLOWED_ORIGIN = https://pdfify.online
5. Optional: add PAGESPEED_KEY (free key from Google Cloud, PageSpeed Insights API) for speed and Core Web Vitals.
6. Copy the Worker URL (looks like https://pdfify-seo.yourname.workers.dev).
7. In seo-checker/index.html, find the line: var LIVE_API='';  and put the URL inside the quotes.
8. Upload the folder to GitHub and push.
