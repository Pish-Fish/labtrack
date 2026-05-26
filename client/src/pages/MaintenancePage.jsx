import { useEffect, useState } from 'react';
import { getMaintenanceLogs, getUpcomingPM, createMaintenanceLog, getAssets } from '../api/services';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import { formatStatus } from '../components/ui/statusColors';

export default function MaintenancePage() {
  const [logs, setLogs] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [assets, setAssets] = useState([]);
  const [form, setForm] = useState({
    assetId: '',
    type: 'PREVENTIVE',
    description: '',
    nextScheduledAt: '',
  });
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('upcoming');

  useEffect(() => {
    getUpcomingPM().then((r) => setUpcoming(r.data));
    getMaintenanceLogs().then((r) => setLogs(r.data));
    getAssets().then((r) => setAssets(r.data));
  }, []);

  async function handleLog(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await createMaintenanceLog(form);
      setForm({ assetId: '', type: 'PREVENTIVE', description: '', nextScheduledAt: '' });
      const [l, u] = await Promise.all([getMaintenanceLogs(), getUpcomingPM()]);
      setLogs(l.data);
      setUpcoming(u.data);
    } finally {
      setSaving(false);
    }
  }

  async function markUpcomingDone(asset) {
    await createMaintenanceLog({
      assetId: asset.id,
      type: 'PREVENTIVE',
      description: `PM completed for ${asset.assetTag}`,
      nextScheduledAt: '',
      outcome: 'DONE',
    });
    const [l, u] = await Promise.all([getMaintenanceLogs(), getUpcomingPM()]);
    setLogs(l.data);
    setUpcoming(u.data);
  }

  async function markUpcomingCancelled(asset) {
    const reason = window.prompt(`Cancel maintenance for ${asset.assetTag}. Enter reason:`) || 'Cancelled by user';
    await createMaintenanceLog({
      assetId: asset.id,
      type: 'PREVENTIVE',
      description: reason,
      nextScheduledAt: '',
      outcome: 'CANCELLED',
    });
    const [l, u] = await Promise.all([getMaintenanceLogs(), getUpcomingPM()]);
    setLogs(l.data);
    setUpcoming(u.data);
  }

  return (
    <div className="page-shell">
      <PageHeader
        title="Maintenance"
        description="Log work performed and track upcoming preventive maintenance."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6">
          <h2 className="text-sm font-semibold text-slate-800 mb-1">Log maintenance</h2>
          <p className="text-xs text-slate-500 mb-5">Record PM or corrective work</p>
          <form onSubmit={handleLog} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Asset</label>
              <select
                value={form.assetId}
                onChange={(e) => setForm({ ...form, assetId: e.target.value })}
                required
                className="input-field"
              >
                <option value="">Select asset…</option>
                {assets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.assetTag} — {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="input-field"
              >
                <option>PREVENTIVE</option>
                <option>CORRECTIVE</option>
                <option>INSPECTION</option>
                <option>REPLACEMENT</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
                required
                placeholder="What was done?"
                className="input-field resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Next scheduled PM</label>
              <input
                type="date"
                value={form.nextScheduledAt}
                onChange={(e) => setForm({ ...form, nextScheduledAt: e.target.value })}
                className="input-field"
              />
            </div>
            <button type="submit" disabled={saving} className="btn-primary w-full">
              {saving ? 'Saving…' : 'Log maintenance'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 card overflow-hidden">
          <div className="flex border-b border-slate-100">
            {['upcoming', 'history'].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-5 py-3.5 text-sm font-medium border-b-2 transition-colors ${
                  tab === t
                    ? 'border-brand-600 text-brand-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                {t === 'upcoming' ? `Upcoming PM (${upcoming.length})` : 'History'}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            {tab === 'upcoming' && (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Asset
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Lab
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Status
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Due date
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {upcoming.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3 font-mono text-xs font-medium">{a.assetTag}</td>
                      <td className="px-5 py-3 text-slate-500">{a.laboratory?.name || '—'}</td>
                      <td className="px-5 py-3">
                        <Badge className="bg-amber-50 text-amber-700 ring-amber-600/20">
                          {formatStatus(a.status)}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-amber-600 font-medium text-xs">
                        {a.nextMaintenanceAt
                          ? new Date(a.nextMaintenanceAt).toLocaleDateString()
                          : 'Overdue'}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            className="text-xs px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            onClick={() => markUpcomingDone(a)}
                          >
                            Mark done
                          </button>
                          <button
                            type="button"
                            className="text-xs px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100"
                            onClick={() => markUpcomingCancelled(a)}
                          >
                            Cancel
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {upcoming.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-slate-400 text-sm">
                        No upcoming PM
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}

            {tab === 'history' && (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Asset
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Type
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Description
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      Performed
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logs.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3 font-mono text-xs font-medium">{l.asset?.assetTag}</td>
                      <td className="px-5 py-3 text-brand-600 font-medium text-xs">{l.type}</td>
                      <td className="px-5 py-3 text-slate-600 max-w-xs truncate">
                        {l.description?.replace(/^\[(DONE|CANCELLED)\]\s*/, '')}
                      </td>
                      <td className="px-5 py-3 text-slate-400 text-xs">
                        <div className="flex items-center gap-2">
                          <span>{new Date(l.performedAt).toLocaleDateString()}</span>
                          {l.description?.startsWith('[DONE]') && (
                            <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-600/20">DONE</Badge>
                          )}
                          {l.description?.startsWith('[CANCELLED]') && (
                            <Badge className="bg-rose-50 text-rose-700 ring-rose-600/20">CANCELLED</Badge>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {logs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-5 py-10 text-center text-slate-400 text-sm">
                        No maintenance records yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
