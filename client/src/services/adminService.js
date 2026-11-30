import { api } from "./api";

export const getAdminStats = () => api("/admin/stats");

export const getMessages = (params = {}) => api("/admin/messages", { params });
export const updateMessage = (id, data) => api(`/admin/messages/${id}`, { method: "PATCH", body: data });
export const deleteMessage = (id) => api(`/admin/messages/${id}`, { method: "DELETE" });

export const getAdminShops = (params = {}) => api("/admin/shops", { params });
export const setShopVerified = (id, verified) =>
  api(`/admin/shops/${id}/verify`, { method: "PATCH", body: { verified } });
export const deleteShop = (id) => api(`/admin/shops/${id}`, { method: "DELETE" });

export const getAdminProducts = (params = {}) => api("/admin/products", { params });

export const getAdminUsers = (params = {}) => api("/admin/users", { params });
