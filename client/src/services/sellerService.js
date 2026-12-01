import { api } from "./api";

const csrfHeaders = (csrfToken) => ({
  "X-CSRF-Token": csrfToken,
});

export const getSellers = (filters = {}) =>
  api("/sellers", { params: filters });

export const getSeller = (id) =>
  api(`/sellers/${id}`);

export const getMySeller = () =>
  api("/sellers/mine");

export const createSeller = (data, csrfToken) =>
  api("/sellers", {
    method: "POST",
    body: data,
    headers: csrfHeaders(csrfToken),
  });

export const updateSeller = (id, data, csrfToken) =>
  api(`/sellers/${id}`, {
    method: "PUT",
    body: data,
    headers: csrfHeaders(csrfToken),
  });

export const deleteSeller = (id, csrfToken) =>
  api(`/sellers/${id}`, {
    method: "DELETE",
    headers: csrfHeaders(csrfToken),
  });

export const saveStock = (sellerId, { product, price, quantity }, csrfToken) =>
  api(`/sellers/${sellerId}/stock`, {
    method: "PUT",
    body: { product, price, quantity },
    headers: csrfHeaders(csrfToken),
  });

export const removeStock = (sellerId, productId, csrfToken) =>
  api(`/sellers/${sellerId}/stock/${productId}`, {
    method: "DELETE",
    headers: csrfHeaders(csrfToken),
  });