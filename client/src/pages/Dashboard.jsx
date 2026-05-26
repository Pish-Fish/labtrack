import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { getAnalyticsSummary, getUpcomingPM } from '../api/services';
import PageHeader from '../components/ui/PageHeader';
import MetricCard from '../components/ui/MetricCard';
import LoadingScreen from '../components/ui/LoadingScreen';

const CHART_COLOR = '#6366f1';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAnalyticsSummary(), getUpcomingPM()])
      .then(([s, u]) => {
        setSummary(s.data);
        setUpcoming(u.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="page-shell">
        <LoadingScreen message="Loading dashboard…" />
      </div>
    );
  }

  const { totals, byType } = summary;

  return (
    <div className="page-shell">
      <PageHeader
        title="Dashboard"
        description="Overview of lab assets, operational status, and upcoming maintenance."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <MetricCard label="Total assets" value={totals.total} sub="across all labs" accent="brand" />
        <MetricCard label="Operational" value={totals.operational} sub="in service" accent="green" />
        <MetricCard label="Due for PM (30d)" value={totals.upcomingPM} accent="amber" />
        <MetricCard label="Critical alerts" value={totals.critical} accent="red" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-sm font-semibold text-slate-800 mb-1">Assets by type</h2>
          <p className="text-xs text-slate-500 mb-5">Distribution across equipment categories</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byType} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis
                type="category"
                dataKey="type"
                tick={{ fontSize: 11, fill: '#475569' }}
                width={100}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 24px -4px rgb(15 23 42 / 0.12)',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="count" fill={CHART_COLOR} radius={[0, 6, 6, 0]} barSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <h2 className="text-sm font-semibold text-slate-800 mb-1">Upcoming maintenance</h2>
          <p className="text-xs text-slate-500 mb-4">Next 30 days</p>
          <div className="space-y-2">
            {upcoming.length === 0 && (
              <p className="text-sm text-slate-400 py-8 text-center">No upcoming PM in the next 30 days.</p>
            )}
            {upcoming.slice(0, 6).map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between gap-3 py-2.5 px-3 rounded-xl hover:bg-slate-50 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-800 font-mono truncate">{a.assetTag}</p>
                  <p className="text-xs text-slate-500 truncate">{a.laboratory?.name || '—'}</p>
                </div>
                <span className="text-xs font-medium text-amber-600 shrink-0">
                  {a.nextMaintenanceAt
                    ? new Date(a.nextMaintenanceAt).toLocaleDateString()
                    : 'Overdue'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
