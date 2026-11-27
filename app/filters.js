// Filters: pure functions that narrow the deal list. No DOM here, so the
// same rules drive the list page and the result count.

export function percentOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function saving(d) {
  return Math.round((d.was - d.price) * 100) / 100;
}

// state: { query, category, store, minDiscount, sort }
export function applyFilters(deals, state) {
  const q = (state.query || "").trim().toLowerCase();
  let out = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.category && state.category !== "all" && d.category !== state.category) return false;
    if (state.store && state.store !== "all" && d.store !== state.store) return false;
    if (state.minDiscount && percentOff(d) < Number(state.minDiscount)) return false;
    return true;
  });
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a) || saving(b) - saving(a),
    saving: (a, b) => saving(b) - saving(a),
    price: (a, b) => a.price - b.price,
    "new-low": (a, b) => {
      const rank = (v) => (v === "new-low" ? 0 : v === "strong" ? 1 : 2);
      return rank(a.verdict) - rank(b.verdict) || percentOff(b) - percentOff(a);
    },
  }[state.sort || "discount"];
  return [...out].sort(by);
}

export const VERDICT_LABEL = {
  "new-low": "New low",
  strong: "Strong deal",
  routine: "Routine sale",
};

export const VERDICT_BLURB = {
  "new-low": "Lowest price ever tracked for this product.",
  strong: "A deep cut that rarely goes this far.",
  routine: "A real saving, but this price comes around often.",
};
