import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { createWorker } from "tesseract.js";
import PageShell from "../../components/layout/PageShell";
import { rupees } from "../../utils/scoring";

// Route: /compare-custom
// Compare TWO products the farmer types in (and photographs). Nothing is sent to the server or saved:
// the photos stay in this browser tab and disappear when the page is closed.

const MAX_IMAGE_MB = 3;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_EXTRAS = 5;

const CROPS = [
  "Wheat",
  "Rice (Paddy)",
  "Mustard",
  "Cotton",
  "Sugarcane",
  "Maize",
  "Chickpea (Chana)",
  "Vegetables / Horticulture",
  "General / Other Crop",
];

const CROP_PROFILES = {
  Wheat: {
    priorityNutrient: "n",
    nutrientNote: "Wheat responds strongly to Nitrogen (N) for tillering and Phosphorus (P2O5) for root development.",
    irrigationNote: "Ensure uniform coverage during crown root initiation and grain-filling stages.",
    seedNote: "Look for higher germination (>85%) and optimal seed rate (~40–45 kg/acre) to keep sowing costs low.",
  },
  "Rice (Paddy)": {
    priorityNutrient: "n",
    nutrientNote: "Paddy has high Nitrogen demand; Potash (K2O) also improves grain filling and lodging resistance.",
    irrigationNote: "High water-saving efficiency is critical if using alternate wetting and drying or drip setups.",
    seedNote: "Higher yield potential and strong germination are key for nursery raising and transplanting.",
  },
  Mustard: {
    priorityNutrient: "s",
    nutrientNote: "Mustard is an oilseed crop—Sulphur (S) is crucial for oil content, alongside Nitrogen and Phosphorus.",
    irrigationNote: "Mustard needs limited water; wider area coverage per unit cost gives better returns.",
    seedNote: "Lower seed rate (~1.5–2 kg/acre) with high germination ensures proper plant spacing.",
  },
  Cotton: {
    priorityNutrient: "k",
    nutrientNote: "Cotton relies heavily on Potash (K2O) and Nitrogen for boll formation and fibre quality.",
    irrigationNote: "Drip irrigation with high water saving and longer warranty pays off well across long cotton cycles.",
    seedNote: "High yield per acre and strong germination directly drive profitability in cotton.",
  },
  Sugarcane: {
    priorityNutrient: "k",
    nutrientNote: "Sugarcane is a heavy feeder requiring balanced N, P, and high Potash (K2O) for sugar recovery.",
    irrigationNote: "Long crop duration (10–12 months) makes warranty and area coverage top priorities.",
    seedNote: "Focus on germination percentage and disease-free yield potential.",
  },
  Maize: {
    priorityNutrient: "n",
    nutrientNote: "Maize is a heavy Nitrogen feeder; Phosphorus helps early root establishment.",
    irrigationNote: "Uniform water delivery prevents moisture stress during tasseling and silking.",
    seedNote: "Hybrid maize rewards high germination (>90%) and strong yield potential.",
  },
  "Chickpea (Chana)": {
    priorityNutrient: "p",
    nutrientNote: "Being a legume, Chickpea fixes its own Nitrogen—prioritize Phosphorus (P2O5) and Sulphur (S) over high N.",
    irrigationNote: "Chickpea needs minimal water; prioritize lower upfront cost and good coverage.",
    seedNote: "Higher germination ensures good field stand under residual soil moisture.",
  },
  "Vegetables / Horticulture": {
    priorityNutrient: "k",
    nutrientNote: "Vegetables need balanced NPK with good Potash (K2O) for fruit size, colour, and shelf life.",
    irrigationNote: "High water saving and longer warranty are essential for frequent vegetable irrigation cycles.",
    seedNote: "High germination percentage is critical for costly vegetable seeds.",
  },
  "General / Other Crop": {
    priorityNutrient: null,
    nutrientNote: "Compare total nutrient concentration (N + P + K + S) against price per kg for best value.",
    irrigationNote: "Balance upfront cost against acres covered, water saving, and warranty years.",
    seedNote: "Balance seed cost per acre (price × seed rate) against expected yield and germination.",
  },
};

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
    { key: "duration", label: "Crop duration", unit: "days", better: "low" },
    { key: "rate", label: "Seed rate", unit: "kg/acre", better: "low" },
  ],
};

const KNOWN_BRANDS = [
  "IFFCO",
  "KRIBHCO",
  "COROMANDEL",
  "YARA",
  "CHAMBAL",
  "NFL",
  "RCF",
  "GNFC",
  "GSFC",
  "PARADEEP",
  "ZUARI",
  "MAHYCO",
  "BAYER",
  "SYNGENTA",
  "NUZIVEEDU",
  "KAVERI",
  "RASI",
  "PIONEER",
  "ADVANTA",
  "JAIN",
  "NETAFIM",
  "FINOLEX",
  "RIVULIS",
];

const blank = () => ({ name: "", brand: "", price: "", packKg: "", image: null, fields: {}, extras: [] });
const num = (v) => (v === "" || v == null || Number.isNaN(Number(v)) ? null : Number(v));
const fmt = (v, unit) => (v == null ? "—" : `${v}${unit ? ` ${unit}` : ""}`);

// Parses extracted OCR label text into structured product fields
function parseLabelText(rawText, category) {
  const clean = rawText.replace(/\s+/g, " ").trim();
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 3);

  const detected = { fields: {} };

  // 1. Brand detection
  const brandRegex = new RegExp(`\\b(${KNOWN_BRANDS.join("|")})\\b`, "i");
  const brandMatch = clean.match(brandRegex);
  if (brandMatch) {
    detected.brand = brandMatch[1].toUpperCase();
  }

  // 2. Category-specific extraction
  if (category === "Fertilizer") {
    // Common single-nutrient fertilizers
    if (/\burea\b/i.test(clean)) {
      detected.name = "Urea (46% N)";
      detected.fields.n = "46";
    } else if (/\bdap\b|di[-\s]?ammonium\s+phosphate/i.test(clean)) {
      detected.name = "DAP (18-46-0)";
      detected.fields.n = "18";
      detected.fields.p = "46";
    } else if (/\bmop\b|muriate\s+of\s+potash/i.test(clean)) {
      detected.name = "MOP (0-0-60)";
      detected.fields.k = "60";
    } else if (/\bssp\b|single\s+super\s+phosphate/i.test(clean)) {
      detected.name = "SSP (0-16-0-11)";
      detected.fields.p = "16";
      detected.fields.s = "11";
    }

    // NPK ratio pattern like "10-26-26", "12:32:16", "20-20-0-13"
    const npksMatch = clean.match(/\b(\d{1,2})\s*[-:]\s*(\d{1,2})\s*[-:]\s*(\d{1,2})(?:\s*[-:]\s*(\d{1,2}))?\b/);
    if (npksMatch) {
      detected.fields.n = npksMatch[1];
      detected.fields.p = npksMatch[2];
      detected.fields.k = npksMatch[3];
      if (npksMatch[4]) detected.fields.s = npksMatch[4];
      if (!detected.name) {
        detected.name = npksMatch[4]
          ? `NPKS ${npksMatch[1]}-${npksMatch[2]}-${npksMatch[3]}-${npksMatch[4]}`
          : `NPK ${npksMatch[1]}-${npksMatch[2]}-${npksMatch[3]}`;
      }
    }

    // Explicit nutrient percentages on back label
    const nMatch = clean.match(/(?:total\s+)?nitrogen[^0-9]{0,12}(\d+(?:\.\d+)?)\s*%/i);
    const pMatch = clean.match(/(?:available\s+)?phosphor(?:us|ic)[^0-9]{0,12}(\d+(?:\.\d+)?)\s*%/i);
    const kMatch = clean.match(/(?:water\s+soluble\s+)?potash|potassium[^0-9]{0,12}(\d+(?:\.\d+)?)\s*%/i);
    const sMatch = clean.match(/sulphur|sulfur[^0-9]{0,12}(\d+(?:\.\d+)?)\s*%/i);
    if (nMatch) detected.fields.n = nMatch[1];
    if (pMatch) detected.fields.p = pMatch[1];
    if (kMatch) detected.fields.k = kMatch[1];
    if (sMatch) detected.fields.s = sMatch[1];
  } else if (category === "Seeds") {
    const germMatch = clean.match(/germination[^0-9]{0,12}(\d+(?:\.\d+)?)\s*%/i);
    const yieldMatch = clean.match(/yield[^0-9]{0,12}(\d+(?:\.\d+)?)\s*(?:q|quintal)/i);
    const durMatch = clean.match(/(?:duration|maturity)[^0-9]{0,12}(\d{2,3})\s*days/i);
    const rateMatch = clean.match(/seed\s*rate[^0-9]{0,12}(\d+(?:\.\d+)?)\s*kg/i);
    if (germMatch) detected.fields.germ = germMatch[1];
    if (yieldMatch) detected.fields.yield = yieldMatch[1];
    if (durMatch) detected.fields.duration = durMatch[1];
    if (rateMatch) detected.fields.rate = rateMatch[1];

    // Variety / Hybrid name line
    const varietyLine = lines.find((l) => /(?:hybrid|variety|seed|bg-ii|bt)/i.test(l) && l.length <= 45);
    if (varietyLine && !detected.name) detected.name = varietyLine;
  } else if (category === "Irrigation") {
    const covMatch = clean.match(/(\d+(?:\.\d+)?)\s*acres?/i);
    const savMatch = clean.match(/(?:water\s*saving|saving)[^0-9]{0,12}(\d+(?:\.\d+)?)\s*%/i);
    const warMatch = clean.match(/warranty[^0-9]{0,12}(\d+(?:\.\d+)?)\s*years?/i);
    if (covMatch) detected.fields.coverage = covMatch[1];
    if (savMatch) detected.fields.saving = savMatch[1];
    if (warMatch) detected.fields.warranty = warMatch[1];

    const irrLine = lines.find((l) => /(?:drip|sprinkler|lateral|pipe|kit)/i.test(l) && l.length <= 45);
    if (irrLine && !detected.name) detected.name = irrLine;
  }

  // 3. Fallback product name from first meaningful header line if still empty
  if (!detected.name && lines.length > 0) {
    const candidate = lines.find(
      (l) => !/^(mrp|net|batch|mfg|exp|marketed|manufactured|govt|subsidy)/i.test(l) && l.length >= 4 && l.length <= 40
    );
    if (candidate) detected.name = candidate;
  }

  // 4. Price / MRP extraction
  const priceMatch = clean.match(/(?:M\.?R\.?P\.?|Max\.?\s*Retail\s*Price|Rs\.?|₹)\s*[:.-]?\s*(\d[\d,]*(?:\.\d{1,2})?)/i);
  if (priceMatch) {
    detected.price = priceMatch[1].replace(/,/g, "");
  }

  // 5. Net Weight extraction (in kg, or converts g to kg)
  const kgMatch = clean.match(/(?:net\s*(?:wt\.?|weight)|contents?)?[^0-9]{0,8}(\d+(?:\.\d+)?)\s*kg\b/i);
  const gMatch = clean.match(/(?:net\s*(?:wt\.?|weight)|contents?)[^0-9]{0,8}(\d{3,4})\s*(?:g|gm|grams?)\b/i);
  if (kgMatch) {
    detected.packKg = kgMatch[1];
  } else if (gMatch) {
    detected.packKg = String(Number(gMatch[1]) / 1000);
  }

  return detected;
}

// Queries your existing FasalVistaar products API to enrich any missing specs from the catalogue
async function matchCatalogueProduct(detectedName, category) {
  if (!detectedName || detectedName.trim().length < 2) return null;
  try {
    const params = new URLSearchParams({ search: detectedName.trim(), category });
    const res = await fetch(`/api/products?${params.toString()}`);
    if (!res.ok) return null;
    const payload = await res.json();
    const list = Array.isArray(payload) ? payload : payload.products || payload.data || [];
    if (!list.length) return null;
    return list[0];
  } catch {
    return null;
  }
}

function ProductPanel({ title, data, errors, onChange, category, catalogue }) {
  const fileRef = useRef(null);
  const [imageError, setImageError] = useState("");
  const [scanStatus, setScanStatus] = useState({ state: "idle", message: "" });
  const set = (patch) => onChange({ ...data, ...patch });

  // Keeps latest data inside async OCR callback
  const dataRef = useRef(data);
  dataRef.current = data;

  const runAutoScan = async (imageUrl) => {
    setScanStatus({ state: "scanning", message: "Scanning pack label text..." });
    let worker;
    try {
      worker = await createWorker("eng");
      const {
        data: { text },
      } = await worker.recognize(imageUrl);
      await worker.terminate();
      worker = null;

      const parsed = parseLabelText(text || "", category);
      let matchedItem = null;

      // Try matching against local catalogue prop first, then backend /api/products
      const searchTerm = parsed.name || dataRef.current.name;
      if (searchTerm && Array.isArray(catalogue) && catalogue.length > 0) {
        const q = searchTerm.toLowerCase();
        matchedItem = catalogue.find(
          (item) =>
            (!item.category || item.category.toLowerCase() === category.toLowerCase()) &&
            item.name?.toLowerCase().includes(q)
        );
      }
      if (!matchedItem && searchTerm) {
        matchedItem = await matchCatalogueProduct(searchTerm, category);
      }

      const current = dataRef.current;
      const mergedFields = { ...current.fields };

      // Apply catalogue specs as baseline if matched
      if (matchedItem?.specs) {
        for (const f of TEMPLATES[category]) {
          if (matchedItem.specs[f.key] != null && !mergedFields[f.key]) {
            mergedFields[f.key] = String(matchedItem.specs[f.key]);
          }
        }
      }

      // Override/fill with OCR-detected specs from the photo
      for (const [k, v] of Object.entries(parsed.fields)) {
        if (v !== undefined && v !== "") {
          mergedFields[k] = v;
        }
      }

      const nextData = {
        ...current,
        name: parsed.name || matchedItem?.name || current.name,
        brand: parsed.brand || matchedItem?.brand || current.brand,
        price: parsed.price || (matchedItem?.price != null ? String(matchedItem.price) : current.price),
        packKg: parsed.packKg || (matchedItem?.packKg != null ? String(matchedItem.packKg) : current.packKg),
        fields: mergedFields,
      };

      onChange(nextData);

      const foundSpecsCount = Object.keys(parsed.fields).length;
      if (matchedItem && foundSpecsCount > 0) {
        setScanStatus({
          state: "done",
          message: `Auto-filled from photo & matched "${matchedItem.name}" in FasalVistaar catalogue. Please verify values below.`,
        });
      } else if (matchedItem) {
        setScanStatus({
          state: "done",
          message: `Matched "${matchedItem.name}" in FasalVistaar catalogue and filled its specs.`,
        });
      } else if (parsed.name || parsed.price || foundSpecsCount > 0) {
        setScanStatus({
          state: "done",
          message: "Auto-filled details from photo label. Please check and edit any value if needed.",
        });
      } else {
        setScanStatus({
          state: "warn",
          message: "Could not read clear numbers from this photo—please type the details below.",
        });
      }
    } catch {
      if (worker) {
        try {
          await worker.terminate();
        } catch {
          // ignore cleanup error
        }
      }
      setScanStatus({
        state: "warn",
        message: "Photo scan could not read the label. You can still enter the details manually below.",
      });
    }
  };

  const pickImage = (file) => {
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) return setImageError("Please choose a JPG, PNG or WebP picture.");
    if (file.size > MAX_IMAGE_MB * 1024 * 1024)
      return setImageError(`The picture is too big. Choose one under ${MAX_IMAGE_MB} MB.`);
    setImageError("");
    if (data.image) URL.revokeObjectURL(data.image.url);
    const url = URL.createObjectURL(file);
    onChange({ ...data, image: { url, name: file.name } });
    runAutoScan(url);
  };

  const removeImage = () => {
    if (data.image) URL.revokeObjectURL(data.image.url);
    set({ image: null });
    setScanStatus({ state: "idle", message: "" });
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
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={scanStatus.state === "scanning"}
                onClick={() => runAutoScan(data.image.url)}
              >
                {scanStatus.state === "scanning" ? "Scanning..." : "Re-scan label"}
              </button>
              <button type="button" className="btn btn-ghost" onClick={removeImage}>
                Remove photo
              </button>
            </div>
          </div>
        ) : (
          <label className="upload-drop">
            <span>
              <strong>Upload a photo</strong> of the pack or label to auto-fill details
            </span>
            <span className="muted small">JPG, PNG or WebP, up to {MAX_IMAGE_MB} MB</span>
            <input ref={fileRef} type="file" accept={IMAGE_TYPES.join(",")} onChange={(e) => pickImage(e.target.files?.[0])} />
          </label>
        )}

        {imageError && <span className="field-error">{imageError}</span>}

        {scanStatus.state !== "idle" && (
          <p
            className={`small ${scanStatus.state === "warn" ? "field-error" : "muted"}`}
            style={{
              marginTop: 8,
              padding: "6px 10px",
              borderRadius: 6,
              background: scanStatus.state === "done" ? "#eef7ee" : "#f5f5f5",
            }}
            role="status"
          >
            {scanStatus.message}
          </p>
        )}
      </div>

      <div className="form-grid">
        <label className="field">
          Product name *
          <input
            className="input"
            value={data.name}
            onChange={(e) => set({ name: e.target.value })}
            placeholder="e.g. NPK 10-26-26"
          />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </label>
        <label className="field">
          Brand
          <input
            className="input"
            value={data.brand}
            onChange={(e) => set({ brand: e.target.value })}
            placeholder="e.g. IFFCO"
          />
        </label>
        <label className="field">
          Price (₹) *
          <input
            className="input"
            type="number"
            min="0"
            step="any"
            value={data.price}
            onChange={(e) => set({ price: e.target.value })}
          />
          {errors.price && <span className="field-error">{errors.price}</span>}
        </label>
        <label className="field">
          Pack weight (kg)
          <input
            className="input"
            type="number"
            min="0"
            step="any"
            value={data.packKg}
            onChange={(e) => set({ packKg: e.target.value })}
            placeholder="to compare price per kg"
          />
        </label>
      </div>

      <h3 style={{ margin: "20px 0 4px" }}>{category} details *</h3>
      <p className="muted small">Auto-filled from photo if readable, or fill from the pack label.</p>
      {errors.specs && (
        <span className="field-error" style={{ display: "block", marginBottom: 8 }}>
          {errors.specs}
        </span>
      )}
      <div className="form-grid">
        {TEMPLATES[category].map((f) => (
          <label className="field" key={f.key}>
            {f.label} ({f.unit})
            <input
              className="input"
              type="number"
              min="0"
              step="any"
              value={data.fields[f.key] ?? ""}
              onChange={(e) => setField(f.key, e.target.value)}
            />
            {errors[f.key] && <span className="field-error">{errors[f.key]}</span>}
          </label>
        ))}
      </div>

      <h3 style={{ margin: "20px 0 8px" }}>Other details</h3>
      {data.extras.map((x, i) => (
        <div className="extra-row" key={i}>
          <input
            className="input"
            aria-label={`Detail name ${i + 1}`}
            placeholder="e.g. Form or Purity %"
            value={x.label}
            onChange={(e) => setExtra(i, { label: e.target.value })}
          />
          <input
            className="input"
            aria-label={`Detail value ${i + 1}`}
            placeholder="e.g. Granular or 98"
            value={x.value}
            onChange={(e) => setExtra(i, { value: e.target.value })}
          />
          <button
            type="button"
            className="btn btn-ghost"
            aria-label={`Remove detail ${i + 1}`}
            onClick={() => set({ extras: data.extras.filter((_, idx) => idx !== i) })}
          >
            ✕
          </button>
        </div>
      ))}
      {data.extras.length < MAX_EXTRAS && (
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => set({ extras: [...data.extras, { label: "", value: "" }] })}
        >
          + Add a detail
        </button>
      )}
    </section>
  );
}

// Builds multi-basis comparison rows + crop-specific agronomic feedback
function buildComparison(category, crop, a, b) {
  const rows = [];
  const nameA = a.name.trim() || "Product A";
  const nameB = b.name.trim() || "Product B";
  const decide = (va, vb, better) =>
    better && va != null && vb != null && va !== vb ? ((better === "high") === (va > vb) ? "a" : "b") : null;

  // 1. Price & Pack weight basis
  const pa = num(a.price),
    pb = num(b.price);
  rows.push({ group: "Cost", label: "Pack price", a: rupees(pa), b: rupees(pb), win: decide(pa, pb, "low") });

  const wA = num(a.packKg),
    wB = num(b.packKg);
  const ka = wA > 0 ? pa / wA : null;
  const kb = wB > 0 ? pb / wB : null;
  if (wA != null || wB != null) {
    rows.push({ group: "Cost", label: "Pack weight", a: fmt(wA, "kg"), b: fmt(wB, "kg"), win: null });
    rows.push({
      group: "Cost",
      label: "Price per kg",
      a: ka == null ? "—" : rupees(Math.round(ka * 10) / 10),
      b: kb == null ? "—" : rupees(Math.round(kb * 10) / 10),
      win: decide(ka, kb, "low"),
    });
  }

  // 2. Category specification basis
  const specWinsA = [];
  const specWinsB = [];
  for (const f of TEMPLATES[category]) {
    const va = num(a.fields[f.key]),
      vb = num(b.fields[f.key]);
    if (va == null && vb == null) continue;
    const win = decide(va, vb, f.better);
    if (win === "a") specWinsA.push(f.label);
    if (win === "b") specWinsB.push(f.label);
    rows.push({ group: "Specs", label: f.label, a: fmt(va, f.unit), b: fmt(vb, f.unit), win });
  }

  // 3. Derived Value-for-Money / Efficiency basis
  if (category === "Fertilizer") {
    const totA = ["n", "p", "k", "s"].reduce((s, k) => s + (num(a.fields[k]) || 0), 0);
    const totB = ["n", "p", "k", "s"].reduce((s, k) => s + (num(b.fields[k]) || 0), 0);
    if (totA > 0 || totB > 0) {
      rows.push({
        group: "Value",
        label: "Total active nutrients (N+P+K+S)",
        a: totA > 0 ? `${Math.round(totA * 10) / 10} %` : "—",
        b: totB > 0 ? `${Math.round(totB * 10) / 10} %` : "—",
        win: decide(totA || null, totB || null, "high"),
      });
      const costNutA = ka != null && totA > 0 ? ka / (totA / 100) : null;
      const costNutB = kb != null && totB > 0 ? kb / (totB / 100) : null;
      if (costNutA != null || costNutB != null) {
        rows.push({
          group: "Value",
          label: "Effective cost per kg nutrient",
          a: costNutA != null ? rupees(Math.round(costNutA * 10) / 10) : "—",
          b: costNutB != null ? rupees(Math.round(costNutB * 10) / 10) : "—",
          win: decide(costNutA, costNutB, "low"),
        });
      }
    }
  } else if (category === "Irrigation") {
    const covA = num(a.fields.coverage),
      covB = num(b.fields.coverage);
    const cpaA = covA > 0 && pa != null ? pa / covA : null;
    const cpaB = covB > 0 && pb != null ? pb / covB : null;
    if (cpaA != null || cpaB != null) {
      rows.push({
        group: "Value",
        label: "Setup cost per acre",
        a: cpaA != null ? rupees(Math.round(cpaA)) : "—",
        b: cpaB != null ? rupees(Math.round(cpaB)) : "—",
        win: decide(cpaA, cpaB, "low"),
      });
    }
  } else if (category === "Seeds") {
    const rateA = num(a.fields.rate),
      rateB = num(b.fields.rate);
    const scaA = ka != null && rateA > 0 ? ka * rateA : null;
    const scaB = kb != null && rateB > 0 ? kb * rateB : null;
    if (scaA != null || scaB != null) {
      rows.push({
        group: "Value",
        label: "Seed cost per acre",
        a: scaA != null ? rupees(Math.round(scaA)) : "—",
        b: scaB != null ? rupees(Math.round(scaB)) : "—",
        win: decide(scaA, scaB, "low"),
      });
    }
  }

  // 4. Custom "Other details" basis
  const labels = [...new Set([...a.extras, ...b.extras].map((x) => x.label.trim()).filter(Boolean))];
  for (const label of labels) {
    const rawA = a.extras.find((x) => x.label.trim().toLowerCase() === label.toLowerCase())?.value.trim() || "";
    const rawB = b.extras.find((x) => x.label.trim().toLowerCase() === label.toLowerCase())?.value.trim() || "";
    const numA = num(rawA),
      numB = num(rawB);
    rows.push({
      group: "Custom",
      label,
      a: rawA || "—",
      b: rawB || "—",
      win: numA != null && numB != null ? decide(numA, numB, "high") : null,
    });
  }

  // 5. Weighted scoring across all bases + Crop priority boost
  const profile = CROP_PROFILES[crop] || CROP_PROFILES["General / Other Crop"];
  let scoreA = 0,
    scoreB = 0;

  rows.forEach((r) => {
    const weight = r.group === "Specs" || r.group === "Value" ? 1.5 : 1;
    if (r.win === "a") scoreA += weight;
    if (r.win === "b") scoreB += weight;
  });

  let cropAdvantage = null;
  if (category === "Fertilizer" && profile.priorityNutrient) {
    const pKey = profile.priorityNutrient;
    const va = num(a.fields[pKey]),
      vb = num(b.fields[pKey]);
    if (va != null && vb != null && va !== vb) {
      cropAdvantage = va > vb ? "a" : "b";
      if (cropAdvantage === "a") scoreA += 1.5;
      else scoreB += 1.5;
    }
  } else if (category === "Seeds") {
    const yA = num(a.fields.yield),
      yB = num(b.fields.yield);
    if (yA != null && yB != null && yA !== yB) {
      cropAdvantage = yA > yB ? "a" : "b";
      if (cropAdvantage === "a") scoreA += 1.5;
      else scoreB += 1.5;
    }
  } else if (category === "Irrigation") {
    const sA = num(a.fields.saving),
      sB = num(b.fields.saving);
    if (sA != null && sB != null && sA !== sB) {
      cropAdvantage = sA > sB ? "a" : "b";
      if (cropAdvantage === "a") scoreA += 1.5;
      else scoreB += 1.5;
    }
  }

  // 6. Crop-tailored agronomic feedback
  const feedbackPoints = [];
  if (category === "Fertilizer") {
    feedbackPoints.push(profile.nutrientNote);
    if (cropAdvantage) {
      const champ = cropAdvantage === "a" ? nameA : nameB;
      const pLabel = TEMPLATES.Fertilizer.find((t) => t.key === profile.priorityNutrient)?.label;
      feedbackPoints.push(
        `For ${crop}, ${champ} provides higher ${pLabel}, making it a stronger match for your crop's key requirement.`
      );
    }
  } else if (category === "Irrigation") {
    feedbackPoints.push(profile.irrigationNote);
  } else if (category === "Seeds") {
    feedbackPoints.push(profile.seedNote);
  }

  if (specWinsA.length > 0) feedbackPoints.push(`${nameA} leads in: ${specWinsA.join(", ")}.`);
  if (specWinsB.length > 0) feedbackPoints.push(`${nameB} leads in: ${specWinsB.join(", ")}.`);

  const cheaper = pa != null && pb != null && pa !== pb ? (pa < pb ? "a" : "b") : null;
  const overallWinner = scoreA === scoreB ? "tie" : scoreA > scoreB ? "a" : "b";

  let verdictTitle = "";
  if (overallWinner === "tie") {
    verdictTitle = `Both products score equally overall for ${crop}.`;
  } else {
    const winnerName = overallWinner === "a" ? nameA : nameB;
    const loserName = overallWinner === "a" ? nameB : nameA;
    verdictTitle = `Recommended for ${crop}: ${winnerName}`;
    if (cheaper && cheaper !== overallWinner) {
      feedbackPoints.push(
        `Although ${loserName} has a lower upfront price, ${winnerName} delivers better overall specifications and value for ${crop}.`
      );
    }
  }

  return {
    rows,
    winsA: rows.filter((r) => r.win === "a").length,
    winsB: rows.filter((r) => r.win === "b").length,
    verdictTitle,
    feedbackPoints,
  };
}

export default function CustomCompare({ catalogue = [] }) {
  const [category, setCategory] = useState("Fertilizer");
  const [crop, setCrop] = useState("Wheat");
  const [a, setA] = useState(blank());
  const [b, setB] = useState(blank());
  const [errors, setErrors] = useState({ a: {}, b: {} });
  const [result, setResult] = useState(null);
  const resultRef = useRef(null);
  const latest = useRef({ a, b });
  latest.current = { a, b };

  // Free photo object URLs on unmount
  useEffect(
    () => () => {
      [latest.current.a, latest.current.b].forEach((p) => p.image && URL.revokeObjectURL(p.image.url));
    },
    []
  );

  const validate = (p) => {
    const e = {};
    if (p.name.trim().length < 2) e.name = "Enter the product name";
    if (num(p.price) == null || num(p.price) < 0) e.price = "Enter the price";

    let filledSpecs = 0;
    for (const f of TEMPLATES[category]) {
      const v = p.fields[f.key];
      if (v !== undefined && v !== "") {
        filledSpecs++;
        if (num(v) == null || num(v) < 0) e[f.key] = "Enter a valid number";
        if (f.unit === "%" && num(v) > 100) e[f.key] = "Percentage cannot exceed 100";
      }
    }
    if (filledSpecs === 0) {
      e.specs = `Please enter at least one ${category.toLowerCase()} detail so we compare beyond just price.`;
    }
    return e;
  };

  const compare = () => {
    const ea = validate(a),
      eb = validate(b);
    setErrors({ a: ea, b: eb });
    if (Object.keys(ea).length || Object.keys(eb).length) {
      setResult(null);
      return;
    }
    setResult({ category, crop, a: { ...a }, b: { ...b }, ...buildComparison(category, crop, a, b) });
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const changeCategory = (c) => {
    setCategory(c);
    setA((p) => ({ ...p, fields: {} }));
    setB((p) => ({ ...p, fields: {} }));
    setResult(null);
    setErrors({ a: {}, b: {} });
  };

  const nameA = result?.a.name.trim() || "Product A",
    nameB = result?.b.name.trim() || "Product B";
  const summary = useMemo(() => {
    if (!result) return "";
    if (result.winsA === result.winsB)
      return `Tied on individual metrics (${result.winsA} each) across cost, specs, and value.`;
    const [top, wins, other, owins] =
      result.winsA > result.winsB
        ? [nameA, result.winsA, nameB, result.winsB]
        : [nameB, result.winsB, nameA, result.winsA];
    return `${top} wins on ${wins} parameter${wins > 1 ? "s" : ""} vs ${other} on ${owins} (evaluating price, specifications, and ${result.crop} suitability).`;
  }, [result, nameA, nameB]);

  return (
    <PageShell
      label="COMPARE YOUR OWN"
      title="Compare Two"
      accent="Products You Choose"
      lead="Upload a photo of each pack to auto-read its label, choose your crop, and get a complete side-by-side recommendation."
    >
      <div className="toolbar">
        <Link className="btn btn-ghost" to="/compare-products">
          ← Back to product list
        </Link>
      </div>

      <div className="panel" style={{ marginBottom: 24 }}>
        <div className="form-grid" style={{ maxWidth: 760 }}>
          <label className="field">
            What are you comparing? *
            <select className="input" value={category} onChange={(e) => changeCategory(e.target.value)}>
              {Object.keys(TEMPLATES).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            Which crop is this for? *
            <select
              className="input"
              value={crop}
              onChange={(e) => {
                setCrop(e.target.value);
                setResult(null);
              }}
            >
              {CROPS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="muted small" style={{ marginTop: 10 }}>
          Upload a clear photo of the pack label to auto-fill specs and match against FasalVistaar&apos;s catalogue. Your
          photos stay in this browser tab and are never uploaded.
        </p>
      </div>

      <div className="custom-grid">
        <ProductPanel title="Product A" data={a} errors={errors.a} onChange={setA} category={category} catalogue={catalogue} />
        <ProductPanel title="Product B" data={b} errors={errors.b} onChange={setB} category={category} catalogue={catalogue} />
      </div>

      <div className="form-actions" style={{ justifyContent: "center", margin: "28px 0" }}>
        <button className="btn" onClick={compare}>
          Compare for {crop}
        </button>
        <button
          className="btn btn-ghost"
          onClick={() => {
            setA(blank());
            setB(blank());
            setResult(null);
            setErrors({ a: {}, b: {} });
          }}
        >
          Start again
        </button>
      </div>

      <div ref={resultRef}>
        {result && (
          <section className="compare" aria-label="Comparison result">
            <div className="compare-head">
              <h2>
                {result.category} for {result.crop}: {nameA} vs {nameB}
              </h2>
            </div>

            <p className="banner banner-ok" role="status">
              {summary}
            </p>

            {/* Crop-tailored recommendation & feedback */}
            <div className="panel" style={{ marginBottom: 20, borderLeft: "4px solid #2e7d32" }}>
              <h3 style={{ margin: "0 0 8px" }}>{result.verdictTitle}</h3>
              <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.6 }}>
                {result.feedbackPoints.map((pt, idx) => (
                  <li key={idx}>{pt}</li>
                ))}
              </ul>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th />
                    {[result.a, result.b].map((p, i) => (
                      <th key={i}>
                        {p.image && <img className="compare-photo" src={p.image.url} alt={`Photo of ${p.name}`} />}
                        {p.name}
                        {p.brand && (
                          <span className="muted small" style={{ display: "block", fontWeight: 400 }}>
                            {p.brand}
                          </span>
                        )}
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
              Green highlights the better value on each parameter (lower cost, higher nutrients/yield/coverage, and better
              fit for {result.crop}). Always verify details against the physical pack label and consult your local Krishi
              Vigyan Kendra (KVK) if unsure.
            </p>
          </section>
        )}
      </div>
    </PageShell>
  );
}