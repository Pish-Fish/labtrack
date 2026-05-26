export const STATUS_COLORS = {
  OPERATIONAL: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  UNDER_MAINTENANCE: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  CRITICAL: 'bg-red-50 text-red-700 ring-red-600/20',
  DISPOSED: 'bg-slate-100 text-slate-500 ring-slate-500/10',
  MISSING: 'bg-violet-50 text-violet-700 ring-violet-600/20',
};

export const ACTION_COLORS = {
  ASSET_CREATED: 'bg-emerald-50 text-emerald-700',
  ASSET_UPDATED: 'bg-brand-50 text-brand-700',
  ASSET_DISPOSED: 'bg-slate-100 text-slate-600',
  MAINTENANCE_LOGGED: 'bg-amber-50 text-amber-700',
  QR_GENERATED: 'bg-violet-50 text-violet-700',
  ASSET_VIEWED: 'bg-slate-50 text-slate-600',
  USER_LOGIN: 'bg-teal-50 text-teal-700',
  QR_SCANNED: 'bg-indigo-50 text-indigo-700',
};

export function formatStatus(status) {
  return status?.replace(/_/g, ' ') ?? '—';
}
