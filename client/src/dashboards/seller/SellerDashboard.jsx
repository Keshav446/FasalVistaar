import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PageShell from "../../components/layout/PageShell";
import Notice from "../../components/common/Notice";
import { getProducts } from "../../services/productService";
import {
  getMySeller,
  createSeller,
  updateSeller,
  saveStock,
  removeStock,
} from "../../services/sellerService";
import MapEmbed from "../../components/common/MapEmbed";
import { findAddress, addressFromCoords } from "../../utils/geocode";
import { useAuth } from "../../context/AuthContext";

const LOW_STOCK = 10;
const PHONE_RE = /^[0-9+\-\s]{8,15}$/;

const idOf = (item) => String(item?._id || item?.id || "");

const scrollIntoEditView = (el) => {
  if (!el || typeof el.scrollIntoView !== "function") return;
  el.scrollIntoView({
    behavior: "smooth",
    block: "nearest",
  });
};

const errorText = (e) =>
  e.details?.length
    ? `${e.message}: ${e.details.map((d) => `${d.field} – ${d.message}`).join("; ")}`
    : e.message;

/* ---------- Create / edit shop form ---------- */
function ShopForm({ initial, submitLabel, busy, onSubmit, onCancel }) {
  const formRef = useRef(null);

  const [form, setForm] = useState({
    name: initial?.name || "",
    area: initial?.area || "",
    phone: initial?.phone || "",
    address: initial?.address || "",
  });

  const [coords, setCoords] = useState(
    initial?.location?.lat != null
      ? { lat: initial.location.lat, lng: initial.location.lng }
      : null
  );

  const [mapQuery, setMapQuery] = useState(initial?.address || "");
  const [mapMsg, setMapMsg] = useState(null);
  const [mapBusy, setMapBusy] = useState(false);
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleEditActivity = () => {
    scrollIntoEditView(formRef.current);
  };

  const findOnMap = async () => {
    const text = form.address.trim();

    if (text.length < 5) {
      setMapMsg({
        type: "err",
        text: "Type your shop address first (street or village, town, district, pincode).",
      });
      return;
    }

    setMapBusy(true);
    setMapMsg({ type: "info", text: "Searching the map…" });

    try {
      const hit = await findAddress(text);
      setMapQuery(text);

      if (hit) {
        setCoords({ lat: hit.lat, lng: hit.lng });
        setMapMsg({
          type: "ok",
          text: "Found it. Check that the pin is at your shop.",
        });
      } else {
        setCoords(null);
        setMapMsg({
          type: "err",
          text: "We could not find this exact address. Add more detail, such as village, tehsil, district and pincode.",
        });
      }
    } catch (e) {
      setMapMsg({ type: "err", text: e.message });
    } finally {
      setMapBusy(false);
    }
  };

  const useCurrent = () => {
    if (!navigator.geolocation) {
      setMapMsg({
        type: "err",
        text: "Your browser does not support location. Type your address instead.",
      });
      return;
    }

    setMapBusy(true);
    setMapMsg({ type: "info", text: "Finding your location…" });

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const c = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };

        setCoords(c);

        try {
          const place = await addressFromCoords(c.lat, c.lng);

          setForm((f) => ({
            ...f,
            address: place.label,
            area: f.area || place.area,
          }));

          setMapQuery(place.label);
          setMapMsg({
            type: "ok",
            text: "Address added. Check that the pin is at your shop.",
          });
        } catch {
          setMapQuery(`${c.lat},${c.lng}`);
          setMapMsg({
            type: "info",
            text: "Location added. Please type your address too so farmers can recognise it.",
          });
        }

        setMapBusy(false);
      },
      () => {
        setMapBusy(false);
        setMapMsg({
          type: "err",
          text: "Could not get your location. Allow location access, or type your address.",
        });
      }
    );
  };

  const submit = (e) => {
    e.preventDefault();

    const err = {};

    if (form.name.trim().length < 2) err.name = "Enter the shop name";
    if (form.area.trim().length < 2) err.area = "Enter the area / town";

    if (!PHONE_RE.test(form.phone.trim())) {
      err.phone = "Enter a valid phone number (8–15 digits)";
    }

    if (form.address.trim().length < 5) {
      err.address =
        "Enter your shop address so farmers can find you on the map";
    }

    setErrors(err);

    if (Object.keys(err).length) return;

    const payload = {
      name: form.name.trim(),
      area: form.area.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
    };

    if (coords) payload.location = coords;

    onSubmit(payload);
  };

  return (
    <form
      ref={formRef}
      className="form-grid"
      onSubmit={submit}
      onFocus={handleEditActivity}
      onInput={handleEditActivity}
      noValidate
    >
      <label className="field">
        Shop name
        <input
          className="input"
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
          placeholder="e.g. Shree Krishi Kendra"
        />
        {errors.name && <span className="field-error">{errors.name}</span>}
      </label>

      <label className="field">
        Area / town
        <input
          className="input"
          value={form.area}
          onChange={(e) => set("area", e.target.value)}
          placeholder="e.g. Chomu, Jaipur"
        />
        {errors.area && <span className="field-error">{errors.area}</span>}
      </label>

      <label className="field">
        Phone
        <input
          className="input"
          value={form.phone}
          onChange={(e) => set("phone", e.target.value)}
          placeholder="e.g. 9800000000"
          inputMode="tel"
        />
        {errors.phone && <span className="field-error">{errors.phone}</span>}
      </label>

      <div className="field" style={{ gridColumn: "1 / -1" }}>
        <label htmlFor="shop-address">Shop address</label>
        <input
          id="shop-address"
          className="input"
          value={form.address}
          onChange={(e) => {
            set("address", e.target.value);
            setCoords(null);
          }}
          placeholder="Street or village, town, district, pincode"
        />

        {errors.address && (
          <span className="field-error">{errors.address}</span>
        )}

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={findOnMap}
            disabled={mapBusy}
          >
            Find on map
          </button>

          <button
            type="button"
            className="btn btn-ghost"
            onClick={useCurrent}
            disabled={mapBusy}
          >
            Use my current location
          </button>
        </div>

        {mapMsg && (
          <span className={`map-msg ${mapMsg.type}`} role="status">
            {mapMsg.text}
          </span>
        )}

        {!coords && form.address.trim().length >= 5 && !mapBusy && (
          <span className="muted small">
            Press “Find on map” so farmers can see how far your shop is from them.
          </span>
        )}

        <MapEmbed query={mapQuery} title="Your shop on the map" />
      </div>

      <div className="form-actions" style={{ gridColumn: "1 / -1" }}>
        <button className="btn" disabled={busy}>
          {busy ? "Saving…" : submitLabel}
        </button>

        {onCancel && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onCancel}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

/* ---------- Stock table row ---------- */
function StockRow({ item, busy, onSave, onRemove }) {
  const rowRef = useRef(null);
  const p = item.product;
  const pid = idOf(p);

  const [price, setPrice] = useState(String(item.price));
  const [qty, setQty] = useState(String(item.quantity));

  useEffect(() => {
    setPrice(String(item.price));
    setQty(String(item.quantity));
  }, [item.price, item.quantity]);

  const handleRowEdit = () => {
    scrollIntoEditView(rowRef.current);
  };

  const priceOk = price !== "" && Number(price) >= 0;
  const qtyOk =
    qty !== "" &&
    Number.isInteger(Number(qty)) &&
    Number(qty) >= 0;

  const dirty =
    Number(price) !== item.price ||
    Number(qty) !== item.quantity;

  return (
    <tr ref={rowRef} onFocus={handleRowEdit} onInput={handleRowEdit}>
      <th scope="row">
        <strong>{p.name}</strong>
        <span
          className="muted small"
          style={{ display: "block", fontWeight: 400 }}
        >
          {p.brand} · {p.unit}
        </span>
      </th>

      <td>
        <input
          className="input input-sm"
          type="number"
          min="0"
          aria-label={`Price of ${p.name}`}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
      </td>

      <td>
        <input
          className="input input-sm"
          type="number"
          min="0"
          step="1"
          aria-label={`Quantity of ${p.name}`}
          value={qty}
          onChange={(e) => setQty(e.target.value)}
        />
      </td>

      <td>
        {item.quantity <= 0 ? (
          <span className="badge badge-off">Out of stock</span>
        ) : item.quantity <= LOW_STOCK ? (
          <span className="badge badge-warn">Low stock</span>
        ) : (
          <span className="badge badge-ok">In stock</span>
        )}
      </td>

      <td>
        <div className="row-actions">
          <button
            className="btn"
            disabled={busy || !dirty || !priceOk || !qtyOk}
            onClick={() => {
              if (!pid) return;
              onSave(pid, {
                price: Number(price),
                quantity: Number(qty),
              });
            }}
          >
            Save
          </button>

          <button
            className="btn btn-ghost"
            disabled={busy}
            onClick={() => {
              if (!pid) return;
              if (
                window.confirm(
                  `Remove ${p.name} from your shop? Farmers will no longer see it.`
                )
              ) {
                onRemove(pid, p.name);
              }
            }}
          >
            Remove
          </button>
        </div>
      </td>
    </tr>
  );
}

/* ---------- Add product form ---------- */
function AddProduct({ options, busy, onAdd }) {
  const formRef = useRef(null);
  const [productId, setProductId] = useState("");
  const [price, setPrice] = useState("");
  const [qty, setQty] = useState("");
  const [error, setError] = useState("");

  const handleAddEdit = () => {
    scrollIntoEditView(formRef.current);
  };

  const choose = (id) => {
    setProductId(id);
    setError("");
    const p = options.find((o) => idOf(o) === id);
    setPrice(p != null && p.price != null ? String(p.price) : "");
  };

  const submit = (e) => {
    e.preventDefault();

    const selected = options.find((o) => idOf(o) === productId);
    const validProductId = idOf(selected) || productId;

    if (!validProductId) return setError("Choose a product");
    if (price === "" || Number(price) < 0) {
      return setError("Enter a valid price");
    }

    if (
      qty === "" ||
      !Number.isInteger(Number(qty)) ||
      Number(qty) < 0
    ) {
      return setError("Quantity must be a whole number (0 or more)");
    }

    setError("");

    onAdd({
      product: validProductId,
      price: Number(price),
      quantity: Number(qty),
    }).then((ok) => {
      if (ok) {
        setProductId("");
        setPrice("");
        setQty("");
      }
    });
  };

  if (options.length === 0) {
    return (
      <p className="muted">
        You have added every product in the catalogue.
      </p>
    );
  }

  return (
    <form
      ref={formRef}
      className="form-grid add-form"
      onSubmit={submit}
      onFocus={handleAddEdit}
      onInput={handleAddEdit}
      noValidate
    >
      <label className="field">
        Product
        <select
          className="input"
          value={productId}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">Choose a product…</option>
          {options.map((o) => {
            const oid = idOf(o);
            return (
              <option key={oid} value={oid}>
                {o.name} ({o.unit})
              </option>
            );
          })}
        </select>
      </label>

      <label className="field">
        Your price (₹)
        <input
          className="input"
          type="number"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
      </label>

      <label className="field">
        Quantity in stock
        <input
          className="input"
          type="number"
          min="0"
          step="1"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
        />
      </label>

      <div className="form-actions">
        <button className="btn" disabled={busy}>
          Add to my shop
        </button>
      </div>

      {error && (
        <span className="field-error" style={{ gridColumn: "1 / -1" }}>
          {error}
        </span>
      )}
    </form>
  );
}

/* ---------- Seller Dashboard ---------- */
export default function SellerDashboard() {
  const { csrfToken } = useAuth();

  const [shop, setShop] = useState(undefined);
  const [problem, setProblem] = useState(null);
  const [catalog, setCatalog] = useState([]);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const addSectionRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const r = await getMySeller();
      setShop(r.data);
      setProblem(null);
    } catch (e) {
      if (e.status === 401) {
        setProblem({ kind: "login" });
      } else if (e.status === 403) {
        setProblem({ kind: "role" });
      } else {
        setProblem({ kind: "error", text: e.message });
      }
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    getProducts({ limit: 50, sort: "rating" })
      .then((r) => setCatalog(Array.isArray(r.data) ? r.data : []))
      .catch(() => {});
  }, []);

  const run = async (action, okText) => {
    setBusy(true);
    setMsg(null);

    try {
      await action();
      await load();
      setMsg({ type: "ok", text: okText });
      return true;
    } catch (e) {
      setMsg({ type: "err", text: errorText(e) });
      return false;
    } finally {
      setBusy(false);
    }
  };

  /* ---------- Login / role / loading states ---------- */
  if (problem?.kind === "login") {
    return (
      <PageShell label="SELLER DASHBOARD" title="Manage Your" accent="Shop">
        <Notice
          title="Please log in"
          text="Log in with your seller account to manage your shop."
          action={
            <Link className="btn" to="/login">
              Go to login
            </Link>
          }
        />
      </PageShell>
    );
  }

  if (problem?.kind === "role") {
    return (
      <PageShell label="SELLER DASHBOARD" title="Manage Your" accent="Shop">
        <Notice
          title="This page is for sellers"
          text="Your account is not a seller account. Register as a seller to list your shop."
        />
      </PageShell>
    );
  }

  if (problem?.kind === "error") {
    return (
      <PageShell label="SELLER DASHBOARD" title="Manage Your" accent="Shop">
        <Notice
          title="Could not load your shop"
          text={problem.text}
          action={
            <button className="btn" onClick={load}>
              Try again
            </button>
          }
        />
      </PageShell>
    );
  }

  if (shop === undefined) {
    return (
      <PageShell label="SELLER DASHBOARD" title="Manage Your" accent="Shop">
        <Notice loading />
      </PageShell>
    );
  }

  /* ---------- Create shop ---------- */
  if (shop === null) {
    return (
      <PageShell
        label="SELLER DASHBOARD"
        title="Add Your"
        accent="Shop"
        lead="Tell farmers where to find you. You can add your products after this step."
      >
        {msg && (
          <p className={`banner banner-${msg.type}`} role="status">
            {msg.text}
          </p>
        )}

        <section className="panel" style={{ maxWidth: 720, margin: "0 auto" }}>
          <h2>Shop details</h2>

          <ShopForm
            submitLabel="Create my shop"
            busy={busy}
            onSubmit={(data) =>
              run(
                () => createSeller(data, csrfToken),
                "Your shop was created. Now add your products."
              )
            }
          />
        </section>
      </PageShell>
    );
  }

  /* ---------- Dashboard ---------- */
  const shopId = idOf(shop);
  const stock = (shop.stock || []).filter((s) => s.product);

  const inShop = new Set(
    stock.map((s) => idOf(s.product)).filter(Boolean)
  );

  const options = catalog.filter((p) => {
    const pid = idOf(p);
    return pid && !inShop.has(pid);
  });

  const units = stock.reduce((sum, s) => sum + s.quantity, 0);

  const low = stock.filter(
    (s) => s.quantity > 0 && s.quantity <= LOW_STOCK
  ).length;

  const out = stock.filter((s) => s.quantity <= 0).length;

  return (
    <PageShell
      label="SELLER DASHBOARD"
      title="Manage"
      accent={shop.name}
      lead="Changes you save here show up for farmers on the Find Sellers page straight away."
    >
      {msg && (
        <p className={`banner banner-${msg.type}`} role="status">
          {msg.text}
        </p>
      )}

      {!shop.verified && (
        <p className="banner banner-warn">
          Your shop is not verified yet, so farmers see a “Not verified” label.
          An admin has to verify it.
        </p>
      )}

      <div className="stats">
        <div className="stat">
          <strong>{stock.length}</strong>
          <span>Products listed</span>
        </div>
        <div className="stat">
          <strong>{units}</strong>
          <span>Units in stock</span>
        </div>
        <div className="stat">
          <strong>{low}</strong>
          <span>Low stock (≤ {LOW_STOCK})</span>
        </div>
        <div className="stat">
          <strong>{out}</strong>
          <span>Out of stock</span>
        </div>
      </div>

      <section className="panel" style={{ marginBottom: 24 }}>
        <div className="compare-head">
          <h2>Shop details</h2>

          {!editing && (
            <button
              className="btn btn-ghost"
              onClick={() => setEditing(true)}
            >
              Edit
            </button>
          )}
        </div>

        {editing ? (
          <ShopForm
            initial={shop}
            submitLabel="Save changes"
            busy={busy}
            onCancel={() => setEditing(false)}
            onSubmit={(data) =>
              run(
                () => updateSeller(shopId, data, csrfToken),
                "Shop details updated."
              ).then((ok) => ok && setEditing(false))
            }
          />
        ) : (
          <dl className="info-list">
            <div>
              <dt>Name</dt>
              <dd>{shop.name}</dd>
            </div>
            <div>
              <dt>Area</dt>
              <dd>{shop.area}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{shop.phone}</dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>
                {shop.address || "Not added yet. Press Edit to add it."}
              </dd>
            </div>
          </dl>
        )}

        {!editing && (
          <MapEmbed
            query={shop.address}
            lat={shop.location?.lat}
            lng={shop.location?.lng}
            title="Your shop on the map"
          />
        )}
      </section>

      <section className="panel" style={{ marginBottom: 24 }}>
        <h2>Your products</h2>

        {stock.length === 0 ? (
          <Notice
            title="No products yet"
            text="Add your first product below so farmers can find your shop."
          />
        ) : (
          <>
            <p className="muted small" style={{ marginBottom: 12 }}>
              Change the price or quantity and press Save. Set the quantity to 0
              to show a product as out of stock.
            </p>

            <div className="table-wrap">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price (₹)</th>
                    <th>Quantity</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>

                <tbody>
                  {stock.map((item, idx) => {
                    const pid = idOf(item.product);
                    return (
                      <StockRow
                        key={pid || idx}
                        item={item}
                        busy={busy}
                        onSave={(targetPid, v) =>
                          run(
                            () =>
                              saveStock(
                                shopId,
                                { product: targetPid, ...v },
                                csrfToken
                              ),
                            "Saved. Farmers can see the new price and quantity."
                          )
                        }
                        onRemove={(targetPid, name) =>
                          run(
                            () => removeStock(shopId, targetPid, csrfToken),
                            `${name} removed from your shop.`
                          )
                        }
                      />
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <section ref={addSectionRef} className="panel">
        <h2>Add a product</h2>

        <AddProduct
          options={options}
          busy={busy}
          onAdd={(v) =>
            run(
              () => saveStock(shopId, v, csrfToken),
              "Product added to your shop."
            )
          }
        />
      </section>
    </PageShell>
  );
}