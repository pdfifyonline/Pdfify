/*
  PDFify SEO Live Checker (Cloudflare Worker)
  --------------------------------------------
  Checks a public website from the server side. Browsers cannot do this.

  Endpoint:  GET /check?url=https://example.com
  Returns:   JSON with one entry per check.

  Optional environment variables (set in Cloudflare, never in code):
    ALLOWED_ORIGIN  e.g. https://pdfify.online   (default: *)
    PAGESPEED_KEY   free Google PageSpeed Insights API key (enables speed and Core Web Vitals)
*/

const TIMEOUT_MS = 8000;
const MAX_BYTES = 300 * 1024;

function cors(env) {
  return {
    'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store',
  };
}

function json(data, status, env) {
  return new Response(JSON.stringify(data, null, 2), {
    status: status || 200,
    headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8' }, cors(env)),
  });
}

// Block private, local and reserved addresses so this cannot be used to probe internal networks.
function isSafeHost(host) {
  const h = host.toLowerCase();
  if (!h || h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal')) return false;
  if (/^(10\.|127\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) return false;
  if (h === '::1' || h.startsWith('[') || /^fc|^fd|^fe80/.test(h)) return false;
  if (!h.includes('.')) return false;
  return true;
}

async function fetchWithTimeout(url, opts) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  const start = Date.now();
  try {
    const res = await fetch(url, Object.assign({ redirect: 'manual', signal: ctrl.signal, headers: { 'User-Agent': 'PDFifySEOChecker/1.0', 'Accept-Encoding': 'gzip, br' } }, opts || {}));
    const ms = Date.now() - start;
    return { res, ms, error: null };
  } catch (e) {
    return { res: null, ms: Date.now() - start, error: String(e && e.message || e) };
  } finally {
    clearTimeout(t);
  }
}

async function readText(res, limit) {
  try {
    const txt = await res.text();
    return txt.length > limit ? txt.slice(0, limit) : txt;
  } catch (e) { return ''; }
}

async function checkRobots(base) {
  const r = await fetchWithTimeout(base + '/robots.txt');
  if (!r.res) return { name: 'Robots.txt Test', status: 'bad', detail: 'Could not fetch robots.txt: ' + r.error };
  if (r.res.status !== 200) return { name: 'Robots.txt Test', status: 'warn', detail: 'robots.txt returned HTTP ' + r.res.status + '. Add one at the site root.' };
  const body = await readText(r.res, MAX_BYTES);
  const disallowAll = /^\s*Disallow:\s*\/\s*$/mi.test(body);
  const sitemap = /^\s*Sitemap:/mi.test(body);
  return {
    name: 'Robots.txt Test',
    status: disallowAll ? 'bad' : 'ok',
    detail: disallowAll ? 'robots.txt blocks the whole site (Disallow: /).' : 'robots.txt found.' + (sitemap ? ' It links to a sitemap.' : ' No Sitemap line.'),
    sitemapInRobots: sitemap,
  };
}

async function checkSitemap(base, sitemapInRobots) {
  const r = await fetchWithTimeout(base + '/sitemap.xml');
  if (r.res && r.res.status === 200) {
    const body = await readText(r.res, MAX_BYTES);
    const count = (body.match(/<loc>/g) || []).length;
    return { name: 'Sitemap Test', status: 'ok', detail: 'sitemap.xml found with ' + count + ' URLs.' };
  }
  return { name: 'Sitemap Test', status: sitemapInRobots ? 'warn' : 'bad', detail: sitemapInRobots ? 'Listed in robots.txt but /sitemap.xml was not found at the default path.' : 'No sitemap.xml found.' };
}

async function checkAdsTxt(base) {
  const r = await fetchWithTimeout(base + '/ads.txt');
  if (r.res && r.res.status === 200) return { name: 'Ads.txt Validation Test', status: 'ok', detail: 'ads.txt found.' };
  return { name: 'Ads.txt Validation Test', status: 'warn', detail: 'No ads.txt (only needed if you show ads).' };
}

async function checkHttpsAndHeaders(url) {
  const out = [];
  const u = new URL(url);
  const httpUrl = 'http://' + u.host + u.pathname;
  const redir = await fetchWithTimeout(httpUrl);
  const loc = redir.res && redir.res.headers.get('location') || '';
  out.push({
    name: 'URL Redirects Test',
    status: redir.res && redir.res.status >= 300 && redir.res.status < 400 && loc.startsWith('https://') ? 'ok' : 'warn',
    detail: redir.res ? ('HTTP to HTTPS: ' + redir.res.status + (loc ? ' to ' + loc : ' (no redirect)')) : 'Could not check: ' + redir.error,
  });

  const main = await fetchWithTimeout(url);
  if (!main.res) {
    out.push({ name: 'SSL Checker and HTTPS Test', status: 'bad', detail: 'HTTPS request failed: ' + main.error });
    return { out, main: null };
  }
  out.push({ name: 'SSL Checker and HTTPS Test', status: 'ok', detail: 'HTTPS connection works (certificate accepted).' });
  const h = main.res.headers;
  out.push({ name: 'HSTS Test', status: h.get('strict-transport-security') ? 'ok' : 'warn', detail: h.get('strict-transport-security') ? 'HSTS header is set.' : 'No Strict-Transport-Security header.' });
  out.push({ name: 'HTML Compression/GZIP Test', status: /gzip|br/.test(h.get('content-encoding') || '') ? 'ok' : 'warn', detail: h.get('content-encoding') ? ('Compressed with ' + h.get('content-encoding') + '.') : 'Response is not compressed.' });
  out.push({ name: 'Time To First Byte Test', status: main.ms < 800 ? 'ok' : (main.ms < 1800 ? 'warn' : 'bad'), detail: 'Response in about ' + main.ms + ' ms (server measurement, includes network).' });
  out.push({ name: 'HTTP2 Test', status: 'warn', detail: 'Protocol version cannot be read reliably from a Worker. Check with the Cloudflare dashboard or a browser DevTools Network tab.' });
  return { out, main };
}

async function checkCustom404(base) {
  const r = await fetchWithTimeout(base + '/this-page-should-not-exist-pdfify-404');
  if (!r.res) return { name: 'Custom 404 Error Page Test', status: 'warn', detail: 'Could not check: ' + r.error };
  if (r.res.status === 404) return { name: 'Custom 404 Error Page Test', status: 'ok', detail: 'Missing pages return HTTP 404.' };
  return { name: 'Custom 404 Error Page Test', status: 'bad', detail: 'Missing pages return HTTP ' + r.res.status + ' instead of 404.' };
}

async function checkCanonicalHosts(url) {
  const u = new URL(url);
  const alt = u.host.startsWith('www.') ? u.host.slice(4) : 'www.' + u.host;
  const r = await fetchWithTimeout(u.protocol + '//' + alt + u.pathname);
  if (!r.res) return { name: 'URL Canonicalization Test', status: 'ok', detail: 'The other host version did not respond, so there is no duplicate to fix.' };
  const loc = r.res.headers.get('location') || '';
  const ok = r.res.status >= 300 && r.res.status < 400 && loc.indexOf(u.host) > -1;
  return { name: 'URL Canonicalization Test', status: ok ? 'ok' : 'warn', detail: ok ? 'The other host version redirects to ' + u.host + '.' : 'The other host version (' + alt + ') does not redirect. Choose one version and redirect the other.' };
}

async function checkSpf(domain) {
  const q = 'https://cloudflare-dns.com/dns-query?name=' + encodeURIComponent(domain) + '&type=TXT';
  const r = await fetchWithTimeout(q, { headers: { Accept: 'application/dns-json' } });
  if (!r.res || !r.res.ok) return { name: 'SPF Records Test', status: 'warn', detail: 'DNS lookup failed.' };
  const data = await r.res.json();
  const txt = (data.Answer || []).map(a => a.data).join(' ');
  const spf = /v=spf1/i.test(txt);
  return { name: 'SPF Records Test', status: spf ? 'ok' : 'warn', detail: spf ? 'SPF record found.' : 'No SPF record found (matters only if the domain sends email).' };
}

async function checkPageSpeed(url, key) {
  if (!key) return [{ name: 'Site Loading Speed Test', status: 'warn', detail: 'Not enabled. Add PAGESPEED_KEY in Worker settings to get speed and Core Web Vitals.' }];
  const api = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed?strategy=mobile&category=performance&url=' + encodeURIComponent(url) + '&key=' + encodeURIComponent(key);
  const r = await fetchWithTimeout(api, { redirect: 'follow' });
  if (!r.res || !r.res.ok) return [{ name: 'Site Loading Speed Test', status: 'warn', detail: 'PageSpeed request failed.' }];
  const d = await r.res.json();
  const lh = d.lighthouseResult || {};
  const a = lh.audits || {};
  const score = Math.round(((lh.categories && lh.categories.performance && lh.categories.performance.score) || 0) * 100);
  const val = id => (a[id] && a[id].displayValue) || '-';
  const sc = id => (a[id] && a[id].score != null) ? a[id].score : 0;
  const st = v => v >= 0.9 ? 'ok' : (v >= 0.5 ? 'warn' : 'bad');
  return [
    { name: 'Site Loading Speed Test', status: score >= 90 ? 'ok' : (score >= 50 ? 'warn' : 'bad'), detail: 'Mobile performance score: ' + score + '/100.' },
    { name: 'First Contentful Paint Test', status: st(sc('first-contentful-paint')), detail: 'FCP: ' + val('first-contentful-paint') },
    { name: 'Largest Contentful Paint Test', status: st(sc('largest-contentful-paint')), detail: 'LCP: ' + val('largest-contentful-paint') },
    { name: 'Cumulative Layout Shift Test', status: st(sc('cumulative-layout-shift')), detail: 'CLS: ' + val('cumulative-layout-shift') },
    { name: 'Render Blocking Resources Test', status: st(sc('render-blocking-resources')), detail: val('render-blocking-resources') },
    { name: 'JavaScript Minification Test', status: st(sc('unminified-javascript')), detail: val('unminified-javascript') },
    { name: 'CSS Minification Test', status: st(sc('unminified-css')), detail: val('unminified-css') },
    { name: 'Image Caching Test', status: st(sc('uses-long-cache-ttl')), detail: 'Cache lifetime: ' + val('uses-long-cache-ttl') },
    { name: 'JS Execution Time Test', status: st(sc('bootup-time')), detail: val('bootup-time') },
    { name: 'Page Objects Test', status: 'ok', detail: 'Requests on the page: ' + val('network-requests') },
  ];
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors(env) });
    const reqUrl = new URL(request.url);
    if (reqUrl.pathname !== '/check') return json({ error: 'Use /check?url=https://example.com' }, 404, env);

    let target = (reqUrl.searchParams.get('url') || '').trim();
    if (!/^https?:\/\//i.test(target)) target = 'https://' + target;
    let u;
    try { u = new URL(target); } catch (e) { return json({ error: 'Invalid URL.' }, 400, env); }
    if (!/^https?:$/.test(u.protocol) || !isSafeHost(u.hostname)) return json({ error: 'This address is not allowed.' }, 400, env);

    const base = u.protocol + '//' + u.host;
    const page = base + u.pathname;
    const results = [];

    const robots = await checkRobots(base);
    results.push(robots);
    results.push(await checkSitemap(base, robots.sitemapInRobots));
    results.push(await checkAdsTxt(base));
    const https = await checkHttpsAndHeaders(page);
    results.push(...https.out);
    results.push(await checkCustom404(base));
    results.push(await checkCanonicalHosts(page));
    results.push(await checkSpf(u.hostname.replace(/^www\./, '')));
    results.push(...await checkPageSpeed(page, env.PAGESPEED_KEY));

    return json({ url: page, checkedAt: new Date().toISOString(), results: results }, 200, env);
  },
};
