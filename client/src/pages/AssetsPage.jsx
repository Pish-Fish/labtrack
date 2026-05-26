import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAssets } from '../api/services';
import PageHeader from '../components/ui/PageHeader';
import LoadingScreen from '../components/ui/LoadingScreen';
import Badge from '../components/ui/Badge';
import { STATUS_COLORS, formatStatus } from '../components/ui/statusColors';

export default function AssetsPage() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  function load() {
    setLoading(true);
    getAssets({ search: search || undefined, status: status || undefined })
      .then((r) => setAssets(r.data))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, [status]);

  return (
    <div className="page-shell">
      <PageHeader
        title="Asset Inventory"
        description="Search and filter laboratory equipment across all locations."
      >
        <Link to="/assets/new" className="btn-primary">
          + Add asset
        </Link>
      </PageHeader>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          placeholder="Search by tag, name, serial…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load()}
          className="input-field sm:max-w-xs"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="input-field sm:w-48"
        >
          <option value="">All statuses</option>
          <option value="OPERATIONAL">Operational</option>
          <option value="UNDER_MAINTENANCE">Under maintenance</option>
          <option value="CRITICAL">Critical</option>
          <option value="MISSING">Missing</option>
        </select>
        <button type="button" onClick={load} className="btn-secondary sm:ml-auto">
          Search
        </button>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <LoadingScreen message="Loading assets…" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80">
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3.5">
                    Asset tag
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3.5">
                    Name
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3.5">
                    Lab
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3.5">
                    Status
                  </th>
                  <th className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3.5">
                    Next PM
                  </th>
                  <th className="px-5 py-3.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assets.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3.5 font-mono text-xs font-medium text-slate-700">{a.assetTag}</td>
                    <td className="px-5 py-3.5 text-slate-800 font-medium">{a.name}</td>
                    <td className="px-5 py-3.5 text-slate-500">{a.laboratory?.name || '—'}</td>
                    <td className="px-5 py-3.5">
                      <Badge className={STATUS_COLORS[a.status] || 'bg-slate-100 text-slate-600'}>
                        {formatStatus(a.status)}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-slate-500 text-xs">
                      {a.nextMaintenanceAt ? new Date(a.nextMaintenanceAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/assets/${a.id}`}
                        className="text-xs font-medium text-brand-600 hover:text-brand-700"
                      >
                        View →
                      </Link>
                    </td>
                  </tr>
                ))}
                {assets.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-400">
                      No assets found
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
