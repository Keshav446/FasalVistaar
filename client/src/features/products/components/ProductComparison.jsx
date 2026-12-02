import { rupees } from "../../../utils/scoring";
import { VerifiedBadge } from "../../../components/cards/ProductCard";

export default function ProductComparison({ items, scores, onClose, onRemove }) {
  const idOf = (p) => p.id || p._id;
  const best = [...items].sort((a, b) => scores[idOf(b)] - scores[idOf(a)])[0];
  const cheapest = Math.min(...items.map((i) => i.price));
  const topRating = Math.max(...items.map((i) => i.rating));
  const ingredientNames = [...new Set(items.flatMap((i) => i.ingredients.map((g) => g.name)))];
  const specNames = [...new Set(items.flatMap((i) => Object.keys(i.specs || {})))];
  const pct = (i, n) => i.ingredients.find((g) => g.name === n)?.percent;
  // Price per kg, only when every product is sold by weight (e.g. "45 kg bag")
  const perKg = (i) => { const m = /(\d+(?:\.\d+)?)\s*kg/i.exec(i.unit || ""); return m ? i.price / Number(m[1]) : null; };
  const showPerKg = items.every((i) => perKg(i) != null);
  const cheapestKg = showPerKg ? Math.min(...items.map(perKg)) : 0;

  const Row = ({ label, render, highlight }) => (
    <tr><th scope="row">{label}</th>{items.map((i) => <td key={idOf(i)} className={highlight?.(i) ? "win" : ""}>{render(i) || "—"}</td>)}</tr>
  );

  return (
    <section className="compare" aria-label="Product comparison">
      <div className="compare-head">
        <h2>Comparing {items.length} {items[0].type || items[0].category} products</h2>
        <button className="btn btn-ghost" onClick={onClose}>Close</button>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th />{items.map((i) => (
            <th key={idOf(i)}>{i.name}{idOf(i) === idOf(best) && <span className="badge badge-ok">Best match</span>}
              <button className="link" onClick={() => onRemove(idOf(i))}>Remove</button></th>))}</tr></thead>
          <tbody>
            <Row label="Brand" render={(i) => i.brand} />
            <Row label="Price" render={(i) => `${rupees(i.price)} / ${i.unit}`} highlight={(i) => i.price === cheapest} />
            {showPerKg && (
              <Row label="Price per kg" render={(i) => rupees(Math.round(perKg(i) * 10) / 10)} highlight={(i) => perKg(i) === cheapestKg} />
            )}
            <Row label="Rating" render={(i) => `${i.rating}★`} highlight={(i) => i.rating === topRating} />
            {ingredientNames.map((n) => (
              <Row key={n} label={n} render={(i) => pct(i, n) != null && `${pct(i, n)}%`}
                highlight={(i) => pct(i, n) != null && pct(i, n) === Math.max(...items.map((x) => pct(x, n) ?? 0))} />
            ))}
            {specNames.map((n) => <Row key={n} label={n} render={(i) => i.specs?.[n]} />)}
            <Row label="Verification" render={(i) => <VerifiedBadge {...i.verification} />} />
            <Row label="Checked against" render={(i) => i.verification.source} />
            <Row label="Suits crops" render={(i) => i.crops.join(", ")} />
            <Row label="Match score" render={(i) => `${scores[idOf(i)]}%`} highlight={(i) => idOf(i) === idOf(best)} />
          </tbody>
        </table>
      </div>
      <p className="muted small">Green cells show the best value in that row (lowest price, highest rating, highest nutrient %). Match score is only a summary of crop fit, rating, verification and budget.</p>
    </section>
  );
}