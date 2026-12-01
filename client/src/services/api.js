const SERVER = (import.meta.env.VITE_API_URL || "http://localhost:5001").replace(/\/+$/, "");
const BASE = SERVER.endsWith("/api") ? SERVER : `${SERVER}/api`;

const getToken = () => localStorage.getItem("token");

export async function api(path, { method = "GET", body, params, headers: extraHeaders = {} } = {}) {
  const qs = params
    ? "?" + new URLSearchParams(Object.entries(params).filter(([, v]) => v !== "" && v != null))
    : "";

  const headers = { ...extraHeaders };

  if (body) headers["Content-Type"] = "application/json";

  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}${qs}`, {
    method,
    headers,
    credentials: "include",
    body: body ? JSON.stringify(body) : undefined,
  });

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(
      res.status === 429
        ? "Too many requests. Please wait a few minutes."
        : json.message || "Something went wrong"
    );
    err.status = res.status;
    err.details = json.details;
    throw err;
  }

  return json;
}