// Views: HTML strings for the list page and the deal page. Every value is
// escaped before it goes into the page.

import { percentOff, saving, VERDICT_LABEL } from "./filters.js";
import { CHECKED_LABEL } from "./data.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const day = (iso) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";

export function dealCard(d) {
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="prices"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saving(d))}</p>
  <p class="verdict verdict-${escape(d.verdict)}">${escape(VERDICT_LABEL[d.verdict])}</p>
  <p class="meta">Checked ${day(d.checked)}</p>
  <p class="go"><a class="btn" href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(d.store)} &rarr;</a></p>
</article>`;
}

export function listView(deals, categories, stores, state, total) {
  const opts = (items, current) =>
    items.map((v) => `<option value="${escape(v)}"${v === current ? " selected" : ""}>${escape(v)}</option>`).join("");
  return `<section class="hero">
  <h1>Real Black Friday deals, checked today.</h1>
  <p class="lede">${total} deals at Amazon and Best Buy, each price read from the store or a deals source that names it — with an honest call on whether it is really a deal. Prices checked <strong>${escape(CHECKED_LABEL)}</strong>. Black Friday is 27 Nov 2026; Cyber Monday is 30 Nov.</p>
</section>
<section class="controls" aria-label="Search and filter deals">
  <label class="search-label">Search <input id="q" type="search" placeholder="Try &ldquo;AirPods&rdquo;, &ldquo;TV&rdquo;, &ldquo;vacuum&rdquo;&hellip;" value="${escape(state.query || "")}"></label>
  <label>Category <select id="category"><option value="all">All categories</option>${opts(categories, state.category || "all")}</select></label>
  <label>Store <select id="store"><option value="all">All stores</option>${opts(stores, state.store || "all")}</select></label>
  <label>Discount <select id="minDiscount">
    <option value="0"${state.minDiscount === "0" || !state.minDiscount ? " selected" : ""}>Any discount</option>
    <option value="20"${state.minDiscount === "20" ? " selected" : ""}>20% off or more</option>
    <option value="30"${state.minDiscount === "30" ? " selected" : ""}>30% off or more</option>
    <option value="40"${state.minDiscount === "40" ? " selected" : ""}>40% off or more</option>
    <option value="50"${state.minDiscount === "50" ? " selected" : ""}>50% off or more</option>
  </select></label>
  <label>Sort <select id="sort">
    <option value="discount"${state.sort === "discount" ? " selected" : ""}>Biggest discount %</option>
    <option value="saving"${state.sort === "saving" ? " selected" : ""}>Biggest saving ($)</option>
    <option value="price"${state.sort === "price" ? " selected" : ""}>Lowest price</option>
    <option value="new-low"${state.sort === "new-low" ? " selected" : ""}>New lows first</option>
  </select></label>
  <button type="button" id="clearFilters" class="clear-btn">Clear filters</button>
</section>
<p class="count" id="count"></p>
<div class="grid" id="grid">${deals.map(dealCard).join("") || '<p class="empty">No deal matches. Try a different search or filter.</p>'}</div>
<section class="how">
  <h2>How to read a deal here</h2>
  <ul>
    <li><strong>New low</strong> — the lowest price ever tracked for that product.</li>
    <li><strong>Strong deal</strong> — a deep cut that rarely goes this far.</li>
    <li><strong>Routine sale</strong> — a real saving, but this price (or close to it) comes around often. Buy it if you need it now, not because the clock is ticking.</li>
  </ul>
  <p>Every deal shows where its price was read and when. Prices can change or sell out — the store page is the final word.</p>
</section>`;
}

export function dealView(d) {
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="prices big"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saving(d))} off the usual ${usd(d.was)}.</p>
  <p class="verdict verdict-${escape(d.verdict)}">${escape(VERDICT_LABEL[d.verdict])}</p>
  <p class="evidence"><strong>Why this call?</strong> ${escape(d.evidence)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
    ${d.note ? `<dt>Good to know</dt><dd>${escape(d.note)}</dd>` : ""}
  </dl>
  <p><a class="btn big" href="${escape(d.url)}" rel="noopener" target="_blank">View at ${escape(d.store)} &rarr;</a></p>
  <p class="fine">Link goes to the product search at ${escape(d.store)}. Prices can change — check the store page before you buy.</p>
</article>`;
}

export function missingView() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
