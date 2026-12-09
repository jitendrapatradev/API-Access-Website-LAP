// Shared helper: fetch from the backend and render a plain, JS-free HTML page
// (server-rendered so ChatGPT's browser tool can read it without running scripts).

const API_BASE =
  process.env.API_BASE || 'https://latestaiprompts-article-generator-backend.onrender.com';

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const page = (title, body, extraHead = '') => `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>${esc(title)}</title>
${extraHead}
<style>
body{font-family:system-ui,sans-serif;margin:0;padding:1rem;background:#0f1115;color:#e6e6e6}
a{color:#8ab4ff} nav a{margin-right:1rem}
pre{white-space:pre-wrap;word-break:break-word;background:#161a22;padding:1rem;border-radius:8px;font-size:13px}
table{border-collapse:collapse;width:100%;font-size:14px}
td,th{border:1px solid #2a3040;padding:.4rem .6rem;text-align:left;vertical-align:top}
.note{color:#9aa4b2;font-size:13px}
</style></head><body>
<nav><a href="/">Home</a><a href="/export-json">Export JSON</a><a href="/export-index">Export Index</a></nav>
${body}
</body></html>`;

async function fetchData(path) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8500);
  try {
    const r = await fetch(API_BASE + path, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error('Backend responded ' + r.status);
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}

const html = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  body,
});

// Shown when the (sleeping) backend doesn't answer in time; auto-retries.
const waking = (err) =>
  html(
    503,
    page(
      'Loading data…',
      `<h1>Backend is waking up…</h1>
<p>The data server was idle and is starting. This page reloads automatically every 8 seconds. Please wait or reload.</p>
<p class="note">${esc(err.message || err)}</p>`,
      '<meta http-equiv="refresh" content="8">'
    )
  );

module.exports = { fetchData, page, html, esc, waking, API_BASE };
