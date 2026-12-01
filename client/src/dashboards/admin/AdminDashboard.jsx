import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageShell from "../../components/layout/PageShell";
import { api } from "../../services/api";
import {
  getAdminStats,
  getMessages,
  updateMessage,
  deleteMessage,
  getAdminShops,
  setShopVerified,
  deleteShop,
  getAdminProducts,
  getAdminUsers,
} from "../../services/adminService";
import { createProduct, updateProduct, deleteProduct } from "../../services/productService";
import "./AdminDashboard.css";

const CATEGORIES = ["Fertilizer", "Irrigation", "Seeds"];

const emptyForm = () => ({
  name: "",
  brand: "",
  category: "Fertilizer",
  type: "",
  description: "",
  crops: "",
  price: "",
  unit: "",
  rating: "",
  verificationStatus: "unverified",
  verificationSource: "",
  ingredients: [{ name: "", percent: "" }],
  specs: [{ key: "", value: "" }],
});

const idOf = (row) => row?.id || row?._id;

const errorText = (e) =>
  e?.details?.length
    ? `${e.message}: ${e.details.map((d) => `${d.field || "field"} – ${d.message}`).join("; ")}`
    : e?.message || "Something went wrong";

const when = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
};

const rupees = (n) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(n) || 0);

function buildProductBody(form) {
  const crops = form.crops.split(",").map((s) => s.trim()).filter(Boolean);
  const body = {
    name: form.name.trim(),
    brand: form.brand.trim(),
    category: form.category,
    crops,
    price: Number(form.price),
    unit: form.unit.trim(),
    verification: {
      status: form.verificationStatus,
      source: form.verificationSource.trim() || (form.verificationStatus === "verified" ? "Admin review" : "Not checked"),
    },
  };
  if (form.type.trim()) body.type = form.type.trim();
  if (form.description.trim()) body.description = form.description.trim();
  if (form.rating !== "") body.rating = Number(form.rating);

  if (form.category === "Fertilizer") {
    const ingredients = form.ingredients
      .filter((row) => row.name.trim() && row.percent !== "")
      .map((row) => ({ name: row.name.trim(), percent: Number(row.percent) }));
    if (ingredients.length) body.ingredients = ingredients;
  } else {
    const specs = {};
    form.specs.forEach((row) => {
      if (row.key.trim() && row.value.trim()) specs[row.key.trim()] = row.value.trim();
    });
    if (Object.keys(specs).length) body.specs = specs;
  }
  return body;
}

function formFromProduct(product) {
  const specsObj = product.specs && typeof product.specs === "object" ? product.specs : {};
  const specRows = Object.entries(specsObj).map(([key, value]) => ({ key, value: String(value) }));
  return {
    name: product.name || "",
    brand: product.brand || "",
    category: product.category || "Fertilizer",
    type: product.type || "",
    description: product.description || "",
    crops: Array.isArray(product.crops) ? product.crops.join(", ") : "",
    price: product.price ?? "",
    unit: product.unit || "",
    rating: product.rating ?? "",
    verificationStatus: product.verification?.status || "unverified",
    verificationSource: product.verification?.source || "",
    ingredients: product.ingredients?.length
      ? product.ingredients.map((row) => ({ name: row.name, percent: String(row.percent) }))
      : [{ name: "", percent: "" }],
    specs: specRows.length ? specRows : [{ key: "", value: "" }],
  };
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState("overview");
  const [notice, setNotice] = useState(null);
  const [stats, setStats] = useState(null);
  const adminName = typeof window !== "undefined" ? localStorage.getItem("adminName") || "Admin" : "Admin";

  useEffect(() => {
    let cancel = false;
    api("/auth/me")
      .then((res) => {
        if (cancel) return;
        if (res.user?.role !== "admin") {
          navigate("/admin/login", { replace: true });
          return;
        }
        setReady(true);
      })
      .catch(() => {
        if (!cancel) navigate("/admin/login", { replace: true });
      });
    return () => {
      cancel = true;
    };
  }, [navigate]);

  const flash = (type, text) => setNotice({ type, text });

  const loadStats = () => {
    getAdminStats()
      .then((res) => setStats(res.data))
      .catch((e) => flash("err", errorText(e)));
  };

  useEffect(() => {
    if (ready) loadStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const logout = async () => {
  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5001";
  try {
    const csrfRes = await fetch(`${apiUrl}/api/auth/csrf`, {
      method: "GET",
      credentials: "include",
    });
    const csrfData = csrfRes.ok ? await csrfRes.json() : null;

    await fetch(`${apiUrl}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
      headers: csrfData?.csrfToken
        ? { "X-CSRF-Token": csrfData.csrfToken }
        : {},
    });
  } catch {
    // Still clear client state if the request fails
  } finally {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("adminName");
    window.dispatchEvent(new Event("auth-change"));
    navigate("/admin/login", { replace: true });
  }
};

  if (!ready) {
    return (
      <PageShell label="ADMIN" title="Checking" accent="access">
        <div className="empty"><span className="spinner" /> <p>Checking your admin session…</p></div>
      </PageShell>
    );
  }

  return (
    <PageShell
      label="ADMIN"
      title="FasalVistaar"
      accent="control room"
      lead={`Signed in as ${adminName}. Farmer messages, shop checks, and the compare catalogue live here. The public site is unchanged.`}
    >
      <div className="admin-app">
        <div className="tabs">
          <Tab id="overview" tab={tab} setTab={setTab}>Overview</Tab>
          <Tab id="messages" tab={tab} setTab={setTab}>
            Messages{stats?.pendingMessages ? <span className="count">{stats.pendingMessages}</span> : null}
          </Tab>
          <Tab id="shops" tab={tab} setTab={setTab}>Shops</Tab>
          <Tab id="products" tab={tab} setTab={setTab}>Compare products</Tab>
          <Tab id="accounts" tab={tab} setTab={setTab}>Accounts</Tab>
          <button type="button" className="btn btn-ghost" style={{ marginLeft: "auto" }} onClick={logout}>Log out</button>
        </div>

        {notice && <div className={`banner banner-${notice.type}`} role="status">{notice.text}</div>}

        {tab === "overview" && <Overview stats={stats} setTab={setTab} />}
        {tab === "messages" && <Messages onChange={loadStats} flash={flash} />}
        {tab === "shops" && <Shops onChange={loadStats} flash={flash} />}
        {tab === "products" && <Products onChange={loadStats} flash={flash} />}
        {tab === "accounts" && <Accounts />}
      </div>
    </PageShell>
  );
}

function Tab({ id, tab, setTab, children }) {
  return (
    <button type="button" className={`tab${tab === id ? " active" : ""}`} onClick={() => setTab(id)}>
      {children}
    </button>
  );
}

function Overview({ stats, setTab }) {
  const cards = [
    { label: "Unread messages", value: stats?.pendingMessages ?? "—", hint: "Waiting for a reply status", tab: "messages" },
    { label: "Shops to verify", value: stats?.unverifiedShops ?? "—", hint: `${stats?.shops ?? 0} shops in total`, tab: "shops" },
    { label: "Compare products", value: stats?.products ?? "—", hint: "Shown on Compare products", tab: "products" },
    { label: "Farmers", value: stats?.farmers ?? "—", hint: `${stats?.sellers ?? 0} seller accounts`, tab: "accounts" },
  ];
  return (
    <div className="stats">
      {cards.map((card) => (
        <button key={card.label} type="button" className="stat clickable" onClick={() => setTab(card.tab)}>
          <strong>{card.value}</strong>
          <span>{card.label}</span>
          <span className="small muted" style={{ display: "block", marginTop: 6 }}>{card.hint}</span>
        </button>
      ))}
    </div>
  );
}

function useDebounced(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

function Messages({ onChange, flash }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState("");
  const [nextStatus, setNextStatus] = useState("pending");
  const [busy, setBusy] = useState(false);
  const q = useDebounced(search);

  useEffect(() => { setPage(1); }, [q, status]);

  useEffect(() => {
    let cancel = false;
    setLoading(true);
    getMessages({ search: q, status, page, limit: 20 })
      .then((res) => {
        if (cancel) return;
        setRows(res.data || []);
        setPages(res.pages || 1);
        setError("");
      })
      .catch((e) => { if (!cancel) setError(errorText(e)); })
      .finally(() => { if (!cancel) setLoading(false); });
    return () => { cancel = true; };
  }, [q, status, page]);

  const open = (row) => {
    setSelected(row);
    setNote(row.adminNote || "");
    setNextStatus(row.status);
  };

  const save = async () => {
    if (!selected) return;
    setBusy(true);
    try {
      const res = await updateMessage(idOf(selected), { status: nextStatus, adminNote: note });
      setSelected(res.data);
      setRows((list) => list.map((row) => (idOf(row) === idOf(res.data) ? res.data : row)));
      flash("ok", "Message updated.");
      onChange();
    } catch (e) {
      flash("err", errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!selected) return;
    if (!window.confirm("Delete this message? This cannot be undone.")) return;
    setBusy(true);
    try {
      await deleteMessage(idOf(selected));
      setRows((list) => list.filter((row) => idOf(row) !== idOf(selected)));
      setSelected(null);
      flash("ok", "Message deleted.");
      onChange();
    } catch (e) {
      flash("err", errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="split">
      <section>
        <div className="toolbar-row">
          <input className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email or message" />
          <select className="input" style={{ maxWidth: 200 }} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In progress</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
        {loading && <div className="empty"><span className="spinner" /><p>Loading messages…</p></div>}
        {error && <div className="banner banner-err">{error}</div>}
        {!loading && !error && rows.length === 0 && <div className="empty"><h3>No messages</h3><p className="muted">Farmer notes from Help & Support will show up here.</p></div>}
        <div className="msg-list">
          {rows.map((row) => (
            <button key={idOf(row)} type="button" className={`msg${selected && idOf(selected) === idOf(row) ? " active" : ""}`} onClick={() => open(row)}>
              <strong>{row.name}</strong>
              <span className="small muted">{row.email} · {row.subject}</span>
              <span className="small" style={{ display: "block", marginTop: 6 }}>{row.message.slice(0, 140)}{row.message.length > 140 ? "…" : ""}</span>
              <StatusBadge status={row.status} />
            </button>
          ))}
        </div>
        <Pager page={page} pages={pages} setPage={setPage} />
      </section>

      <aside className="panel">
        {!selected && <p className="muted">Select a message to read it, change its status, or leave an internal note.</p>}
        {selected && (
          <>
            <h2 style={{ marginBottom: 8 }}>{selected.subject}</h2>
            <p className="small muted">{selected.name} · {selected.email}</p>
            <p className="small muted" style={{ marginBottom: 12 }}>{when(selected.createdAt)}</p>
            <p style={{ whiteSpace: "pre-wrap", marginBottom: 16 }}>{selected.message}</p>
            <label className="field">Status
              <select className="input" value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
                <option value="pending">Pending</option>
                <option value="in-progress">In progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </label>
            <label className="field" style={{ marginTop: 12 }}>Internal note
              <textarea className="input" value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="Only admins see this" />
            </label>
            <div className="form-actions" style={{ marginTop: 14 }}>
              <button type="button" className="btn" disabled={busy} onClick={save}>{busy ? "Saving…" : "Save"}</button>
              <button type="button" className="btn btn-danger" disabled={busy} onClick={remove}>Delete</button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

function StatusBadge({ status }) {
  const cls = status === "resolved" ? "badge-ok" : status === "in-progress" ? "badge-warn" : "badge-off";
  const label = status === "in-progress" ? "In progress" : status === "resolved" ? "Resolved" : "Pending";
  return <span className={`badge ${cls}`} style={{ marginTop: 8 }}>{label}</span>;
}

function Shops({ onChange, flash }) {
  const [search, setSearch] = useState("");
  const [verified, setVerified] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const q = useDebounced(search);

  useEffect(() => { setPage(1); }, [q, verified]);

  const load = () => {
    setLoading(true);
    getAdminShops({ search: q, verified, page, limit: 20 })
      .then((res) => {
        setRows(res.data || []);
        setPages(res.pages || 1);
        setError("");
      })
      .catch((e) => setError(errorText(e)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [q, verified, page]);

  const toggle = async (shop) => {
    setBusyId(idOf(shop));
    try {
      const res = await setShopVerified(idOf(shop), !shop.verified);
      setRows((list) => list.map((row) => (idOf(row) === idOf(shop) ? { ...row, ...res.data } : row)));
      flash("ok", res.data.verified ? `${shop.name} is now verified.` : `${shop.name} is no longer verified.`);
      onChange();
    } catch (e) {
      flash("err", errorText(e));
    } finally {
      setBusyId("");
    }
  };

  const remove = async (shop) => {
    if (!window.confirm(`Delete ${shop.name}? Farmers will no longer see this shop or its stock.`)) return;
    setBusyId(idOf(shop));
    try {
      await deleteShop(idOf(shop));
      setRows((list) => list.filter((row) => idOf(row) !== idOf(shop)));
      flash("ok", `${shop.name} deleted.`);
      onChange();
    } catch (e) {
      flash("err", errorText(e));
    } finally {
      setBusyId("");
    }
  };

  return (
    <section>
      <div className="toolbar-row">
        <input className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search shop, area or phone" />
        <select className="input" style={{ maxWidth: 200 }} value={verified} onChange={(e) => setVerified(e.target.value)}>
          <option value="">All shops</option>
          <option value="false">Waiting for verification</option>
          <option value="true">Verified</option>
        </select>
      </div>
      {loading && <div className="empty"><span className="spinner" /><p>Loading shops…</p></div>}
      {error && <div className="banner banner-err">{error}</div>}
      {!loading && !error && rows.length === 0 && <div className="empty"><h3>No shops</h3><p className="muted">New seller shops appear here before they are verified.</p></div>}
      {!loading && rows.length > 0 && (
        <div className="table-wrap">
          <table className="dash-table">
            <thead>
              <tr>
                <th>Shop</th>
                <th>Owner</th>
                <th>Phone</th>
                <th>Stock</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((shop) => (
                <tr key={idOf(shop)}>
                  <th scope="row">
                    <strong>{shop.name}</strong>
                    <span className="muted small" style={{ display: "block", fontWeight: 400 }}>{shop.area}{shop.rating ? ` · ${shop.rating}★` : ""}</span>
                  </th>
                  <td>{shop.owner?.name || "—"}<span className="muted small" style={{ display: "block" }}>{shop.owner?.email || ""}</span></td>
                  <td>{shop.phone}</td>
                  <td>{shop.stockCount ?? shop.stock?.length ?? 0}</td>
                  <td>{shop.verified ? <span className="badge badge-ok">Verified</span> : <span className="badge badge-warn">Not verified</span>}</td>
                  <td>
                    <div className="row-actions">
                      <button type="button" className="btn" disabled={busyId === idOf(shop)} onClick={() => toggle(shop)}>
                        {shop.verified ? "Unverify" : "Verify"}
                      </button>
                      <button type="button" className="btn btn-danger" disabled={busyId === idOf(shop)} onClick={() => remove(shop)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={page} pages={pages} setPage={setPage} />
    </section>
  );
}

function Products({ onChange, flash }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const q = useDebounced(search);

  useEffect(() => { setPage(1); }, [q, category]);

  useEffect(() => {
    let cancel = false;
    setLoading(true);
    getAdminProducts({ search: q, category, page, limit: 20 })
      .then((res) => {
        if (cancel) return;
        setRows(res.data || []);
        setPages(res.pages || 1);
        setError("");
      })
      .catch((e) => { if (!cancel) setError(errorText(e)); })
      .finally(() => { if (!cancel) setLoading(false); });
    return () => { cancel = true; };
  }, [q, category, page, busy]);

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const startCreate = () => {
    setEditingId("");
    setForm(emptyForm());
    setFormError("");
    setOpen(true);
  };

  const startEdit = (product) => {
    setEditingId(idOf(product));
    setForm(formFromProduct(product));
    setFormError("");
    setOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    const body = buildProductBody(form);
    if (body.name.length < 2) return setFormError("Enter the product name.");
    if (!body.brand) return setFormError("Enter the brand.");
    if (!body.crops.length) return setFormError("Add at least one crop, separated by commas.");
    if (!body.unit) return setFormError("Enter the unit, for example 45 kg bag.");
    if (Number.isNaN(body.price) || body.price < 0) return setFormError("Enter a valid price.");
    setBusy(true);
    setFormError("");
    try {
      if (editingId) {
        await updateProduct(editingId, body);
        flash("ok", "Product updated. It is on the compare page.");
      } else {
        await createProduct(body);
        flash("ok", "Product added to the compare catalogue.");
      }
      setOpen(false);
      setForm(emptyForm());
      setEditingId("");
      onChange();
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (product) => {
    if (!window.confirm(`Delete ${product.name}? It will also disappear from every shop's stock.`)) return;
    setBusy(true);
    try {
      await deleteProduct(idOf(product));
      flash("ok", `${product.name} deleted.`);
      if (editingId === idOf(product)) setOpen(false);
      onChange();
    } catch (e) {
      flash("err", errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <div className="toolbar-row">
        <input className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search product or brand" />
        <select className="input" style={{ maxWidth: 200 }} value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((item) => <option key={item}>{item}</option>)}
        </select>
        <button type="button" className="btn" onClick={startCreate}>Add product</button>
      </div>

      {open && (
        <form className="panel" onSubmit={submit} style={{ marginBottom: 18 }}>
          <h2 style={{ marginBottom: 8 }}>{editingId ? "Edit product" : "Add a compare product"}</h2>
          <p className="small muted" style={{ marginBottom: 8 }}>These are the products farmers compare. Same category and type can be compared with each other.</p>
          <div className="form-grid">
            <label className="field">Name
              <input className="input" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Urea (46% N)" />
            </label>
            <label className="field">Brand
              <input className="input" value={form.brand} onChange={(e) => set("brand", e.target.value)} placeholder="IFFCO" />
            </label>
            <label className="field">Category
              <select className="input" value={form.category} onChange={(e) => set("category", e.target.value)}>
                {CATEGORIES.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label className="field">Type
              <input className="input" value={form.type} onChange={(e) => set("type", e.target.value)} placeholder="Drip Irrigation, Hybrid Maize…" />
            </label>
            <label className="field">Crops
              <input className="input" value={form.crops} onChange={(e) => set("crops", e.target.value)} placeholder="Wheat, Rice, Maize" />
            </label>
            <label className="field">Price (₹)
              <input className="input" type="number" min="0" value={form.price} onChange={(e) => set("price", e.target.value)} />
            </label>
            <label className="field">Unit
              <input className="input" value={form.unit} onChange={(e) => set("unit", e.target.value)} placeholder="45 kg bag" />
            </label>
            <label className="field">Rating (0–5, optional)
              <input className="input" type="number" min="0" max="5" step="0.1" value={form.rating} onChange={(e) => set("rating", e.target.value)} />
            </label>
            <label className="field" style={{ gridColumn: "1 / -1" }}>Short description
              <input className="input" value={form.description} onChange={(e) => set("description", e.target.value)} maxLength={400} />
            </label>
            <label className="field">Catalogue check
              <select className="input" value={form.verificationStatus} onChange={(e) => set("verificationStatus", e.target.value)}>
                <option value="unverified">Unverified</option>
                <option value="verified">Verified</option>
              </select>
            </label>
            <label className="field">Source
              <input className="input" value={form.verificationSource} onChange={(e) => set("verificationSource", e.target.value)} placeholder="FCO 1985, BIS, admin review" />
            </label>
          </div>

          {form.category === "Fertilizer" ? (
            <IngredientFields rows={form.ingredients} onChange={(ingredients) => set("ingredients", ingredients)} />
          ) : (
            <SpecFields rows={form.specs} onChange={(specs) => set("specs", specs)} />
          )}

          {formError && <div className="banner banner-err" style={{ marginTop: 12 }}>{formError}</div>}
          <div className="form-actions" style={{ marginTop: 14 }}>
            <button className="btn" disabled={busy}>{busy ? "Saving…" : editingId ? "Save changes" : "Add product"}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </form>
      )}

      {loading && <div className="empty"><span className="spinner" /><p>Loading products…</p></div>}
      {error && <div className="banner banner-err">{error}</div>}
      {!loading && !error && rows.length === 0 && <div className="empty"><h3>No products yet</h3><p className="muted">Add the first product farmers can compare.</p></div>}
      {!loading && rows.length > 0 && (
        <div className="table-wrap">
          <table className="dash-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Crops</th>
                <th>Price</th>
                <th>Check</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((product) => (
                <tr key={idOf(product)}>
                  <th scope="row">
                    <strong>{product.name}</strong>
                    <span className="muted small" style={{ display: "block", fontWeight: 400 }}>{product.brand}{product.type ? ` · ${product.type}` : ""}</span>
                  </th>
                  <td>{product.category}</td>
                  <td>{(product.crops || []).join(", ")}</td>
                  <td>{rupees(product.price)}<span className="muted small" style={{ display: "block" }}>/ {product.unit}</span></td>
                  <td>{product.verification?.status === "verified" ? <span className="badge badge-ok">Verified</span> : <span className="badge badge-off">Unverified</span>}</td>
                  <td>
                    <div className="row-actions">
                      <button type="button" className="btn btn-ghost" onClick={() => startEdit(product)}>Edit</button>
                      <button type="button" className="btn btn-danger" disabled={busy} onClick={() => remove(product)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={page} pages={pages} setPage={setPage} />
    </section>
  );
}

function IngredientFields({ rows, onChange }) {
  const update = (index, key, value) => onChange(rows.map((row, i) => (i === index ? { ...row, [key]: value } : row)));
  return (
    <div style={{ marginTop: 16 }}>
      <h3>Nutrients</h3>
      {rows.map((row, index) => (
        <div key={index} className="inline-fields" style={{ marginTop: 8 }}>
          <input className="input" placeholder="Nitrogen (N)" value={row.name} onChange={(e) => update(index, "name", e.target.value)} />
          <input className="input" type="number" min="0" max="100" placeholder="%" value={row.percent} onChange={(e) => update(index, "percent", e.target.value)} />
          <button type="button" className="btn btn-ghost" onClick={() => onChange(rows.filter((_, i) => i !== index))}>Remove</button>
        </div>
      ))}
      <button type="button" className="btn btn-ghost" style={{ marginTop: 8 }} onClick={() => onChange([...rows, { name: "", percent: "" }])}>Add nutrient</button>
    </div>
  );
}

function SpecFields({ rows, onChange }) {
  const update = (index, key, value) => onChange(rows.map((row, i) => (i === index ? { ...row, [key]: value } : row)));
  return (
    <div style={{ marginTop: 16 }}>
      <h3>Specifications</h3>
      {rows.map((row, index) => (
        <div key={index} className="inline-fields" style={{ marginTop: 8 }}>
          <input className="input" placeholder="Warranty" value={row.key} onChange={(e) => update(index, "key", e.target.value)} />
          <input className="input" placeholder="2 years" value={row.value} onChange={(e) => update(index, "value", e.target.value)} />
          <button type="button" className="btn btn-ghost" onClick={() => onChange(rows.filter((_, i) => i !== index))}>Remove</button>
        </div>
      ))}
      <button type="button" className="btn btn-ghost" style={{ marginTop: 8 }} onClick={() => onChange([...rows, { key: "", value: "" }])}>Add spec</button>
    </div>
  );
}

function Accounts() {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const q = useDebounced(search);

  useEffect(() => { setPage(1); }, [q, role]);

  useEffect(() => {
    let cancel = false;
    setLoading(true);
    getAdminUsers({ search: q, role, page, limit: 20 })
      .then((res) => {
        if (cancel) return;
        setRows(res.data || []);
        setPages(res.pages || 1);
        setError("");
      })
      .catch((e) => { if (!cancel) setError(errorText(e)); })
      .finally(() => { if (!cancel) setLoading(false); });
    return () => { cancel = true; };
  }, [q, role, page]);

  return (
    <section>
      <div className="toolbar-row">
        <input className="input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email" />
        <select className="input" style={{ maxWidth: 200 }} value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">All roles</option>
          <option value="farmer">Farmers</option>
          <option value="seller">Sellers</option>
          <option value="admin">Admins</option>
        </select>
      </div>
      <p className="small muted" style={{ marginBottom: 12 }}>Read only. Passwords are never shown. Admins are created with the backend script, not from the public register page.</p>
      {loading && <div className="empty"><span className="spinner" /><p>Loading accounts…</p></div>}
      {error && <div className="banner banner-err">{error}</div>}
      {!loading && !error && rows.length === 0 && <div className="empty"><h3>No accounts</h3></div>}
      {!loading && rows.length > 0 && (
        <div className="table-wrap">
          <table className="dash-table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr>
            </thead>
            <tbody>
              {rows.map((user) => (
                <tr key={idOf(user)}>
                  <th scope="row">{user.name}</th>
                  <td>{user.email}</td>
                  <td><span className="badge badge-off">{user.role}</span></td>
                  <td>{when(user.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={page} pages={pages} setPage={setPage} />
    </section>
  );
}

function Pager({ page, pages, setPage }) {
  if (pages <= 1) return null;
  return (
    <div className="pager">
      <button type="button" className="btn btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span className="small muted">Page {page} of {pages}</span>
      <button type="button" className="btn btn-ghost" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
    </div>
  );
}
