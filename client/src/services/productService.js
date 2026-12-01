import { api } from "./api";

// filters: { search, crop, category, maxPrice, verifiedOnly, sort, page, limit }
export const getProducts = (filters = {}) => api("/products", { params: filters });
export const getProduct = (id) => api(`/products/${id}`);
export const compareProducts = (ids, extra = {}) => api("/products/compare", { params: { ids: ids.join(","), ...extra } });
// location: { lat, lng, maxKm } (all optional)
export const getProductSellers = (id, location = {}) => api(`/products/${id}/sellers`, { params: location });

const csrfHeaders = (csrfToken) =>
  csrfToken ? { "X-CSRF-Token": csrfToken } : {};

// Admin only. csrfToken is required by the API for create, update and delete.
export const createProduct = (data, csrfToken) =>
  api("/products", { method: "POST", body: data, headers: csrfHeaders(csrfToken) });
export const updateProduct = (id, data, csrfToken) =>
  api(`/products/${id}`, { method: "PUT", body: data, headers: csrfHeaders(csrfToken) });
export const deleteProduct = (id, csrfToken) =>
  api(`/products/${id}`, { method: "DELETE", headers: csrfHeaders(csrfToken) });