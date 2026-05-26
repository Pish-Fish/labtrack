import { useEffect, useState } from 'react';
import { clearAuditLogs, deleteAuditLog, getAuditLogs } from '../api/services';
import PageHeader from '../components/ui/PageHeader';
import LoadingScreen from '../components/ui/LoadingScreen';
import Badge from '../components/ui/Badge';
import { ACTION_COLORS } from '../components/ui/statusColors';

function formatDetails(details) {
  if (!details || typeof details !== 'object') return '—';
  const entries = Object.entries(details);
  if (!entries.length) return '—';
  return entries
    .map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : String(v)}`)
    .join('\n');
}

export default function AuditPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);

  async function loadLogs() {
    setLoading(true);
    try {
      const r = await getAuditLogs({ limit: 100 });
      setLogs(r.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLogs();
  }, []);

  async function handleDelete(id) {
    await deleteAuditLog(id);
    setLogs((prev) => prev.filter((l) => l.id !== id));
  }

  async function handleClearAll() {
    if (!window.confirm('Clear all audit logs? This cannot be undone.')) return;
    setClearing(true);
    try {
      await clearAuditLogs();
      setLogs([]);
    } finally {
      setClearing(false);
    }
  }

  return (
    <div className="page-shell">
      <PageHeader
        title="Audit Trail"
        description="Every action in the system is recorded for accountability and compliance."
      >
        <button type="button" className="btn-secondary" onClick={loadLogs} disabled={loading}>
          Refresh
        </button>
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700 shadow-sm transition hover:bg-rose-100 disabled:opacity-50"
          onClick={handleClearAll}
          disabled={clearing || logs.length === 0}
        >
          {clearing ? 'Clearing…' : 'Clear logs'}
        </button>
      </PageHeader>

      <div className="card overflow-hidden">
        {loading ? (
          <LoadingScreen message="Loading audit logs…" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80">
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Time
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    User
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Action
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Asset
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Details
                  </th>
                  <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Remove
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3 text-slate-500 whitespace-nowrap text-xs">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-slate-700">{log.user?.email || 'system'}</td>
                    <td className="px-5 py-3">
                      <Badge
                        className={
                          ACTION_COLORS[log.action] || 'bg-slate-100 text-slate-600 ring-slate-500/10'
                        }
                      >
                        {log.action.replace(/_/g, ' ')}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-600">
                      {log.asset?.assetTag || '—'}
                    </td>
                    <td className="px-5 py-3 text-slate-600 text-xs max-w-md">
                      <pre className="whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed">
                        {formatDetails(log.details)}
                      </pre>
                    </td>
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        className="text-xs px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100"
                        onClick={() => handleDelete(log.id)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-400">
                      No audit logs yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
