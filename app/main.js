// FridayFind: a Black Friday deal finder. List page (#/) with search,
// category / store / discount filters and sorting; one page per deal
// (#/deal/<id>). All data lives in data.js — no network requests.
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, CATEGORIES, STORES } from "./data.js";
import { applyFilters, percentOff } from "./filters.js";
import { listView, dealView, missingView, dealCard } from "./views.js";

const app = document.getElementById("app");

const state = { query: "", category: "all", store: "all", minDiscount: "0", sort: "discount" };

function renderGrid() {
  const shown = applyFilters(deals, state);
  const grid = document.getElementById("grid");
  const count = document.getElementById("count");
  if (grid) {
    grid.innerHTML =
      shown.map(dealCard).join("") ||
      '<p class="empty">No deal matches. Try a different search or filter.</p>';
  }
  if (count) {
    const bits = [];
    if (state.query) bits.push(`matching “${state.query}”`);
    if (state.category !== "all") bits.push(`in ${state.category}`);
    if (state.store !== "all") bits.push(`at ${state.store}`);
    if (Number(state.minDiscount) > 0) bits.push(`${state.minDiscount}% off or more`);
    count.textContent = `Showing ${shown.length} of ${deals.length} deals${bits.length ? " " + bits.join(", ") : ""}.`;
  }
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | FridayFind`;
    app.innerHTML = found ? dealView(found) : missingView();
  } else {
    document.title = "FridayFind — Real Black Friday deals, checked today";
    app.innerHTML = listView(applyFilters(deals, state), CATEGORIES, STORES, state, deals.length);
    const q = document.getElementById("q");
    q.addEventListener("input", () => {
      state.query = q.value;
      renderGrid();
    });
    for (const [id, key] of [["category", "category"], ["store", "store"], ["minDiscount", "minDiscount"], ["sort", "sort"]]) {
      document.getElementById(id).addEventListener("change", (e) => {
        state[key] = e.target.value;
        renderGrid();
      });
    }
    document.getElementById("clearFilters").addEventListener("click", () => {
      Object.assign(state, { query: "", category: "all", store: "all", minDiscount: "0", sort: "discount" });
      render(); // re-render restores the control values from the reset state
    });
    renderGrid();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
