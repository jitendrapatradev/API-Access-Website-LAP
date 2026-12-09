const { fetchData, page, html, esc, waking } = require('./_render');

exports.handler = async () => {
  try {
    const data = await fetchData('/api/public/export-json');
    return html(
      200,
      page(
        'Export JSON – Article Card Blocks',
        `<h1>Export JSON</h1>
<p class="note">${data.length} articles · generated ${new Date().toISOString()} · raw JSON: <a href="/raw/export-json">/raw/export-json</a></p>
<pre id="data">${esc(JSON.stringify(data, null, 2))}</pre>`
      )
    );
  } catch (err) {
    return waking(err);
  }
};
