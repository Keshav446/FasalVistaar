import { CROPS, CATEGORIES, CATEGORY_TYPES } from "../../../data/categories";

export default function ProductFilters({ filters, setFilters }) {
  const set = (k, v) => setFilters((f) => ({ ...f, [k]: v }));
  const types = filters.category ? CATEGORY_TYPES[filters.category] : Object.values(CATEGORY_TYPES).flat();

  return (
    <form className="filters" onSubmit={(e) => e.preventDefault()}>
      <input className="input" placeholder="Search product or brand" aria-label="Search product or brand" value={filters.q} onChange={(e) => set("q", e.target.value)} />
      <select className="input" aria-label="Category" value={filters.category} onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value, type: "" }))}>
        <option value="">All categories</option>
        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
      </select>
      <select className="input" aria-label="Type" value={filters.type} onChange={(e) => set("type", e.target.value)}>
        <option value="">All types</option>
        {types.map((t) => <option key={t}>{t}</option>)}
      </select>
      <select className="input" aria-label="Crop" value={filters.crop} onChange={(e) => set("crop", e.target.value)}>
        <option value="">Any crop</option>
        {CROPS.map((c) => <option key={c}>{c}</option>)}
      </select>
      <input className="input" type="number" min="0" placeholder="Max budget (₹)" aria-label="Max budget" value={filters.budget} onChange={(e) => set("budget", e.target.value)} />
      <label className="check"><input type="checkbox" checked={filters.verifiedOnly} onChange={(e) => set("verifiedOnly", e.target.checked)} /> Verified only</label>
    </form>
  );
}