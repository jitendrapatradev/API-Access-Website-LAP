const { fetchData, page, html, esc, waking } = require('./_render');

exports.handler = async () => {
  try {
    const data = await fetchData('/api/public/export-index');
    const rows = data
      .map((a) => `<tr><td>${esc(a.slug)}</td><td>${esc(a.title)}</td><td>${esc(a.publishDate)}</td></tr>`)
      .join('\n');
    return html(
      200,
      page(
        'Export Index – Articles',
        `<h1>Export Index</h1>
<p class="note">${data.length} articles · generated ${new Date().toISOString()} · raw JSON: <a href="/raw/export-index">/raw/export-index</a></p>
<table><thead><tr><th>slug</th><th>title</th><th>publishDate</th></tr></thead><tbody>
${rows}
</tbody></table>
<h2>JSON</h2>
<pre id="data">${esc(JSON.stringify(data, null, 2))}</pre>`
      )
    );
  } catch (err) {
    return waking(err);
  }
};
