import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PageShell from "../../components/layout/PageShell";
import { rupees } from "../../utils/scoring";

// Route: /compare-custom
// Compare TWO products the farmer types in (and photographs). Nothing is sent to the server or saved:
// the photos stay in this browser tab and disappear when the page is closed.

const MAX_IMAGE_MB = 3;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_EXTRAS = 5;

// Details to ask for, per category. better: "high" | "low" | null (null = just show, no winner)
const TEMPLATES = {
  Fertilizer: [
    { key: "n", label: "Nitrogen (N)", unit: "%", better: "high" },
    { key: "p", label: "Phosphorus (P2O5)", unit: "%", better: "high" },
    { key: "k", label: "Potash (K2O)", unit: "%", better: "high" },
    { key: "s", label: "Sulphur (S)", unit: "%", better: "high" },
  ],
  Irrigation: [
    { key: "coverage", label: "Area covered", unit: "acres", better: "high" },
    { key: "saving", label: "Water saving", unit: "%", better: "high" },
    { key: "warranty", label: "Warranty", unit: "years", better: "high" },
  ],
  Seeds: [
    { key: "yield", label: "Average yield", unit: "q/acre", better: "high" },
    { key: "germ", label: "Germination", unit: "%", better: "high" },
    { key: "duration", label: "Crop duration", unit: "days", better: null },
    { key: "rate", label: "Seed rate", unit: "kg/acre", better: "low" },
  ],
};

const blank = () => ({ name: "", brand: "", price: "", packKg: "", image: null, fields: {}, extras: [] });
const num = (v) => (v === "" || v == null || Number.isNaN(Number(v)) ? null : Number(v));
const fmt = (v, unit) => (v == null ? "—" : `${v}${unit ? ` ${unit}` : ""}`);

function ProductPanel({ title, data, errors, onChange, category }) {
  const fileRef = useRef(null);
  const [imageError, setImageError] = useState("");
  const set = (patch) => onChange({ ...data, ...patch });

  const pickImage = (file) => {
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) return setImageError("Please choose a JPG, PNG or WebP picture.");
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) return setImageError(`The picture is too big. Choose one under ${MAX_IMAGE_MB} MB.`);
    setImageError("");
    if (data.image) URL.revokeObjectURL(data.image.url);
    set({ image: { url: URL.createObjectURL(file), name: file.name } });
  };
  const removeImage = () => {
    if (data.image) URL.revokeObjectURL(data.image.url);
    set({ image: null });
    if (fileRef.current) fileRef.current.value = "";
  };

  const setField = (key, value) => set({ fields: { ...data.fields, [key]: value } });
  const setExtra = (i, patch) => set({ extras: data.extras.map((x, idx) => (idx === i ? { ...x, ...patch } : x)) });

  return (
    <section className="panel custom-panel" aria-label={title}>
      <h2>{title}</h2>

      <div className="upload">
        {data.image ? (
          <div className="upload-preview">
            <img src={data.image.url} alt={`Photo of ${data.name || title}`} />
            <button type="button" className="btn btn-ghost" onClick={removeImage}>Remove photo</button>
          </div>
        ) : (
          <label className="upload-drop">
            <span><strong>Add a photo</strong> of the pack or label (optional)</span>
            <span className="muted small">JPG, PNG or WebP, up to {MAX_IMAGE_MB} MB</span>
            <input ref={fileRef} type="file" accept={IMAGE_TYPES.join(",")} onChange={(e) => pickImage(e.target.files?.[0])} />
          </label>
        )}
        {imageError && <span className="field-error">{imageError}</span>}
      </div>

      <div className="form-grid">
        <label className="field">Product name *
          <input className="input" value={data.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. NPK 10-26-26" />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </label>
        <label className="field">Brand
          <input className="input" value={data.brand} onChange={(e) => set({ brand: e.target.value })} placeholder="e.g. IFFCO" />
        </label>
        <label className="field">Price (₹) *
          <input className="input" type="number" min="0" step="any" value={data.price} onChange={(e) => set({ price: e.target.value })} />
          {errors.price && <span className="field-error">{errors.price}</span>}
        </label>
        <label className="field">Pack weight (kg)
          <input className="input" type="number" min="0" step="any" value={data.packKg} onChange={(e) => set({ packKg: e.target.value })} placeholder="to compare price per kg" />
        </label>
      </div>

      <h3 style={{ margin: "20px 0 4px" }}>{category} details</h3>
      <p className="muted small">Fill what is printed on the pack. Leave blank what you do not know.</p>
      <div className="form-grid">
        {TEMPLATES[category].map((f) => (
          <label className="field" key={f.key}>{f.label} ({f.unit})
            <input className="input" type="number" min="0" step="any" value={data.fields[f.key] ?? ""} onChange={(e) => setField(f.key, e.target.value)} />
            {errors[f.key] && <span className="field-error">{errors[f.key]}</span>}
          </label>
        ))}
      </div>

      <h3 style={{ margin: "20px 0 8px" }}>Other details</h3>
      {data.extras.map((x, i) => (
        <div className="extra-row" key={i}>
          <input className="input" aria-label={`Detail name ${i + 1}`} placeholder="e.g. Form" value={x.label} onChange={(e) => setExtra(i, { label: e.target.value })} />
          <input className="input" aria-label={`Detail value ${i + 1}`} placeholder="e.g. Granular" value={x.value} onChange={(e) => setExtra(i, { value: e.target.value })} />
          <button type="button" className="btn btn-ghost" aria-label={`Remove detail ${i + 1}`} onClick={() => set({ extras: data.extras.filter((_, idx) => idx !== i) })}>✕</button>
        </div>
      ))}
      {data.extras.length < MAX_EXTRAS && (
        <button type="button" className="btn btn-ghost" onClick={() => set({ extras: [...data.extras, { label: "", value: "" }] })}>+ Add a detail</button>
      )}
    </section>
  );
}

// Builds the comparison rows and counts which product is better in each
function buildComparison(category, a, b) {
  const rows = [];
  const decide = (va, vb, better) => (better && va != null && vb != null && va !== vb ? ((better === "high") === (va > vb) ? "a" : "b") : null);

  const pa = num(a.price), pb = num(b.price);
  rows.push({ label: "Price", a: rupees(pa), b: rupees(pb), win: decide(pa, pb, "low") });

  const ka = num(a.packKg) > 0 ? pa / num(a.packKg) : null;
  const kb = num(b.packKg) > 0 ? pb / num(b.packKg) : null;
  if (num(a.packKg) != null || num(b.packKg) != null) {
    rows.push({ label: "Pack weight", a: fmt(num(a.packKg), "kg"), b: fmt(num(b.packKg), "kg"), win: null });
    rows.push({ label: "Price per kg", a: ka == null ? "—" : rupees(Math.round(ka * 10) / 10), b: kb == null ? "—" : rupees(Math.round(kb * 10) / 10), win: decide(ka, kb, "low") });
  }

  for (const f of TEMPLATES[category]) {
    const va = num(a.fields[f.key]), vb = num(b.fields[f.key]);
    if (va == null && vb == null) continue;
    rows.push({ label: f.label, a: fmt(va, f.unit), b: fmt(vb, f.unit), win: decide(va, vb, f.better) });
  }

  const labels = [...new Set([...a.extras, ...b.extras].map((x) => x.label.trim()).filter(Boolean))];
  for (const label of labels) {
    const find = (p) => p.extras.find((x) => x.label.trim().toLowerCase() === label.toLowerCase())?.value.trim() || "—";
    rows.push({ label, a: find(a), b: find(b), win: null });
  }

  return { rows, winsA: rows.filter((r) => r.win === "a").length, winsB: rows.filter((r) => r.win === "b").length };
}

export default function CustomCompare() {
  const [category, setCategory] = useState("Fertilizer");
  const [a, setA] = useState(blank());
  const [b, setB] = useState(blank());
  const [errors, setErrors] = useState({ a: {}, b: {} });
  const [result, setResult] = useState(null);
  const resultRef = useRef(null);
  const latest = useRef({ a, b });
  latest.current = { a, b };

  // free the photo memory when leaving the page
  useEffect(() => () => { [latest.current.a, latest.current.b].forEach((p) => p.image && URL.revokeObjectURL(p.image.url)); }, []);

  const validate = (p) => {
    const e = {};
    if (p.name.trim().length < 2) e.name = "Enter the product name";
    if (num(p.price) == null || num(p.price) < 0) e.price = "Enter the price";
    for (const f of TEMPLATES[category]) {
      const v = p.fields[f.key];
      if (v !== undefined && v !== "" && (num(v) == null || num(v) < 0)) e[f.key] = "Enter a number";
      if (f.unit === "%" && num(v) > 100) e[f.key] = "A percentage cannot be above 100";
    }
    return e;
  };

  const compare = () => {
    const ea = validate(a), eb = validate(b);
    setErrors({ a: ea, b: eb });
    if (Object.keys(ea).length || Object.keys(eb).length) { setResult(null); return; }
    setResult({ category, a: { ...a }, b: { ...b }, ...buildComparison(category, a, b) });
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const changeCategory = (c) => {
    setCategory(c);
    setA((p) => ({ ...p, fields: {} }));
    setB((p) => ({ ...p, fields: {} }));
    setResult(null);
    setErrors({ a: {}, b: {} });
  };

  const nameA = result?.a.name.trim() || "Product A", nameB = result?.b.name.trim() || "Product B";
  const summary = useMemo(() => {
    if (!result) return "";
    if (result.winsA === result.winsB) return `Both products are equal on the details you entered (${result.winsA} each).`;
    const [top, wins, other, owins] = result.winsA > result.winsB ? [nameA, result.winsA, nameB, result.winsB] : [nameB, result.winsB, nameA, result.winsA];
    return `${top} is better on ${wins} detail${wins > 1 ? "s" : ""}, ${other} on ${owins}.`;
  }, [result, nameA, nameB]);

  return (
    <PageShell
      label="COMPARE YOUR OWN"
      title="Compare Two"
      accent="Products You Choose"
      lead="Found a product that is not on FasalVistaar? Type in its details, add a photo, and see both side by side."
    >
      <div className="toolbar"><Link className="btn btn-ghost" to="/compare-products">← Back to product list</Link></div>

      <div className="panel" style={{ marginBottom: 24 }}>
        <label className="field" style={{ maxWidth: 360 }}>What are you comparing?
          <select className="input" value={category} onChange={(e) => changeCategory(e.target.value)}>
            {Object.keys(TEMPLATES).map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <p className="muted small" style={{ marginTop: 8 }}>
          Both products must be from the same category, so only one choice is needed. Your photos are only shown on this
          page. They are not uploaded or saved.
        </p>
      </div>

      <div className="custom-grid">
        <ProductPanel title="Product A" data={a} errors={errors.a} onChange={setA} category={category} />
        <ProductPanel title="Product B" data={b} errors={errors.b} onChange={setB} category={category} />
      </div>

      <div className="form-actions" style={{ justifyContent: "center", margin: "28px 0" }}>
        <button className="btn" onClick={compare}>Compare side by side</button>
        <button className="btn btn-ghost" onClick={() => { setA(blank()); setB(blank()); setResult(null); setErrors({ a: {}, b: {} }); }}>Start again</button>
      </div>

      <div ref={resultRef}>
        {result && (
          <section className="compare" aria-label="Comparison result">
            <div className="compare-head"><h2>{result.category}: {nameA} vs {nameB}</h2></div>
            <p className="banner banner-ok" role="status">{summary}</p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th />
                    {[result.a, result.b].map((p, i) => (
                      <th key={i}>
                        {p.image && <img className="compare-photo" src={p.image.url} alt={`Photo of ${p.name}`} />}
                        {p.name}
                        {p.brand && <span className="muted small" style={{ display: "block", fontWeight: 400 }}>{p.brand}</span>}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((r) => (
                    <tr key={r.label}>
                      <th scope="row">{r.label}</th>
                      <td className={r.win === "a" ? "win" : ""}>{r.a}</td>
                      <td className={r.win === "b" ? "win" : ""}>{r.b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="muted small">
              Green shows the better value for each detail (lower price, higher nutrient or yield). This uses only what you
              typed in, so check the pack label, and ask an expert if you are unsure.
            </p>
          </section>
        )}
      </div>
    </PageShell>
  );
}