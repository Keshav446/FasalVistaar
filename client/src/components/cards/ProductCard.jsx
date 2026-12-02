import { Link } from "react-router-dom";
import { rupees } from "../../utils/scoring";

export function VerifiedBadge({ status, source }) {
  const ok = status === "verified";
  return <span className={`badge ${ok ? "badge-ok" : "badge-warn"}`} title={source}>{ok ? "Verified" : "Not verified"}</span>;
}

export default function ProductCard({ product, score, selected, onToggleCompare, disableCompare, disabledReason, onOpen }) {
  const id = product.id || product._id;
  return (
    <article className={`card ${selected ? "card-selected" : ""}`}>
      <div className="card-head">
        <h3><Link className="card-title" to={`/compare-products/${id}`}>{product.name}</Link></h3>
        <VerifiedBadge {...product.verification} />
      </div>
      <p className="muted">{product.brand} · {product.type || product.category} · {product.rating}★</p>
      <p className="price">{rupees(product.price)} <span className="muted">/ {product.unit}</span></p>
      {product.ingredients.length > 0 && (
        <div className="npk" aria-label="Nutrient content">
          {product.ingredients.map((i) => (
            <span key={i.name} className="npk-item" title={i.name}>
              <b>{(i.name.match(/\(([^)]+)\)/) || [, i.name])[1]}</b> {i.percent}%
            </span>
          ))}
        </div>
      )}
      {product.specs && (
        <div className="npk">
          {Object.entries(product.specs).slice(0, 2).map(([k, v]) => (
            <span key={k} className="npk-item"><b>{k}:</b> {v}</span>
          ))}
        </div>
      )}
      <p className="muted small">Suits: {product.crops.join(", ")}</p>
      {score != null && (
        <>
          <p className="match">Match score: <strong>{score}%</strong></p>
          <div className="meter" aria-hidden="true"><span style={{ width: `${score}%` }} /></div>
        </>
      )}
      <div className="card-actions">
        <button className="btn btn-ghost" onClick={() => onOpen(product)}>Find best shop</button>
        <label className={`check ${disableCompare && !selected ? "disabled" : ""}`} title={disableCompare && !selected ? disabledReason : undefined}>
          <input type="checkbox" checked={selected} disabled={disableCompare && !selected} onChange={() => onToggleCompare(id)} />
          Compare
        </label>
      </div>
    </article>
  );
}