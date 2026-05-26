// client/src/api/services.js
import api from './client';

// ── Auth ────────────────────────────────────────────────────
export const login    = (data)  => api.post('/auth/login', data);
export const getMe    = ()      => api.get('/auth/me');

// ── Assets ─────────────────────────────────────────────────
export const getAssets    = (params) => api.get('/assets', { params });
export const getLaboratories = ()    => api.get('/assets/laboratories');
export const getAsset     = (id)     => api.get(`/assets/${id}`);
export const createAsset  = (data)   => api.post('/assets', data);
export const updateAsset  = (id, d)  => api.put(`/assets/${id}`, d);
export const deleteAsset  = (id)     => api.delete(`/assets/${id}`);
export const getQRCode    = (id)     => api.get(`/assets/${id}/qr`);

// ── Maintenance ─────────────────────────────────────────────
export const getMaintenanceLogs = (params) => api.get('/maintenance', { params });
export const getUpcomingPM      = ()        => api.get('/maintenance/upcoming');
export const createMaintenanceLog = (data)  => api.post('/maintenance', data);

// ── Audit ───────────────────────────────────────────────────
export const getAuditLogs = (params) => api.get('/audit', { params });
export const deleteAuditLog = (id) => api.delete(`/audit/${id}`);
export const clearAuditLogs = () => api.delete('/audit');

// ── Analytics ───────────────────────────────────────────────
export const getAnalyticsSummary = () => api.get('/analytics/summary');
