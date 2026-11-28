// HTML for each page, built from the deal data. Every value is escaped
// before it goes into the page. Prices are in US dollars.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => Math.round((d.was - d.price) * 100) / 100;
const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

export const VERDICTS = {
  low: { label: 'All-time low', cls: 'v-low', icon: '★' },
  strong: { label: 'Strong deal', cls: 'v-strong', icon: '●' },
  fair: { label: 'Fair deal', cls: 'v-fair', icon: '◐' },
  weak: { label: 'Barely a deal', cls: 'v-weak', icon: '○' },
};

export function verdictBadge(d) {
  const v = VERDICTS[d.verdict];
  return `<span class="verdict ${v.cls}" title="${escape(d.why)}">${v.icon} ${v.label}</span>`;
}

export function card(d) {
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <div class="price-row"><span class="price">${usd(d.price)}</span><s class="was">${usd(d.was)}</s><span class="pct">−${percentOff(d)}%</span></div>
  <p class="save">You save ${usd(saved(d))}</p>
  <div class="card-foot">${verdictBadge(d)}<a class="shop" href="${escape(d.url)}" target="_blank" rel="noopener">Shop at ${escape(d.store)} ↗</a></div>
  <p class="checked">Checked ${day(d.checked)} · ${escape(d.source)}</p>
</article>`;
}

export function applyFilters(deals, f) {
  const q = (f.q || '').trim().toLowerCase();
  let out = deals.filter((d) => {
    if (f.cat && d.category !== f.cat) return false;
    if (f.store && d.store !== f.store) return false;
    if (f.verdict && d.verdict !== f.verdict) return false;
    if (f.min && percentOff(d) < Number(f.min)) return false;
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const sort = f.sort || 'discount';
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a),
    saved: (a, b) => saved(b) - saved(a),
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
  };
  out = [...out].sort(by[sort] || by.discount);
  return out;
}

export function stats(deals) {
  const total = deals.reduce((s, d) => s + saved(d), 0);
  const avg = Math.round(deals.reduce((s, d) => s + percentOff(d), 0) / deals.length);
  const lows = deals.filter((d) => d.verdict === 'low').length;
  return { total, avg, lows };
}

function option(value, current, label) {
  return `<option value="${escape(value)}"${value === current ? ' selected' : ''}>${escape(label)}</option>`;
}

export function list(deals, f, categories, stores) {
  const shown = applyFilters(deals, f);
  const s = stats(deals);
  const cards = shown.length ? shown.map(card).join('') : '<p class="empty">No deal matches those filters. Clear the search or lower the discount.</p>';
  return `
<section class="hero">
  <p class="kicker">BLACK FRIDAY · CYBER MONDAY 2026</p>
  <h1>Real deals, checked by hand.</h1>
  <p class="lede">Every price below was read from a store or a deals roundup on 28 Nov 2026 and
  given an honest verdict — all-time low, strong, fair, or barely a deal. No inflated
  “was” price gets a free pass.</p>
  <ul class="statbar">
    <li><b>${deals.length}</b> deals checked</li>
    <li><b>${s.avg}%</b> average discount</li>
    <li><b>${usd(s.total)}</b> total savings</li>
    <li><b>${s.lows}</b> all-time lows</li>
  </ul>
</section>
<section class="filters" aria-label="Search and filter deals">
  <label class="search">Search <input id="q" type="search" placeholder="AirPods, TV, LEGO…" value="${escape(f.q || '')}"></label>
  <label>Category
    <select id="cat"><option value="">All categories</option>${categories.map((c) => option(c, f.cat || '', c)).join('')}</select>
  </label>
  <label>Store
    <select id="store"><option value="">All stores</option>${stores.map((c) => option(c, f.store || '', c)).join('')}</select>
  </label>
  <label>Discount
    <select id="min">
      ${option('', f.min || '', 'Any discount')}
      ${option('25', f.min || '', '25% off or more')}
      ${option('40', f.min || '', '40% off or more')}
      ${option('50', f.min || '', '50% off or more')}
    </select>
  </label>
  <label>Verdict
    <select id="verdict">
      ${option('', f.verdict || '', 'Any verdict')}
      ${Object.entries(VERDICTS).map(([k, v]) => option(k, f.verdict || '', v.label)).join('')}
    </select>
  </label>
  <label>Sort
    <select id="sort">
      ${option('discount', f.sort || 'discount', 'Biggest % off')}
      ${option('saved', f.sort || 'discount', 'Most dollars saved')}
      ${option('priceAsc', f.sort || 'discount', 'Lowest price')}
      ${option('priceDesc', f.sort || 'discount', 'Highest price')}
    </select>
  </label>
</section>
<p class="count" id="count">${shown.length} of ${deals.length} deals</p>
<section class="deals" id="deals">${cards}</section>
<section class="method">
  <h2>How the verdict works</h2>
  <ul>
    <li><span class="verdict v-low">★ All-time low</span> — a roundup calls it the lowest price yet, or it beats every earlier sale price we could find.</li>
    <li><span class="verdict v-strong">● Strong deal</span> — a big cut, usually 40% or more, off a stable list price.</li>
    <li><span class="verdict v-fair">◐ Fair deal</span> — a real saving, but the same price has shown up at earlier sales.</li>
    <li><span class="verdict v-weak">○ Barely a deal</span> — under 15% off, or a “was” price that is the list price, not the street price.</li>
  </ul>
  <p>Prices were checked 28 Nov 2026, 00:45 UTC, from the roundups named on each deal.
  Prices move fast on Black Friday — always check the live listing before you buy.</p>
</section>`;
}

export function deal(d, deals) {
  const others = deals.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h1>${escape(d.title)}</h1>
  <div class="price-row big"><span class="price">${usd(d.price)}</span><s class="was">${usd(d.was)}</s><span class="pct">−${percentOff(d)}%</span></div>
  <p class="save">You save ${usd(saved(d))} off the usual price of ${usd(d.was)}.</p>
  <div class="verdict-box ${VERDICTS[d.verdict].cls}">
    <h2>Is it really a deal? ${VERDICTS[d.verdict].icon} ${VERDICTS[d.verdict].label}</h2>
    <p>${escape(d.why)}</p>
  </div>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off — save ${usd(saved(d))}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="shop big-shop" href="${escape(d.url)}" target="_blank" rel="noopener">Find it at ${escape(d.store)} ↗</a></p>
  ${others.length ? `<h2>More ${escape(d.category)} deals</h2><section class="deals">${others.map(card).join('')}</section>` : ''}
</article>`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
