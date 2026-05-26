export default function MetricCard({ label, value, sub, accent = 'brand' }) {
  const accents = {
    brand: 'from-brand-500 to-indigo-600',
    green: 'from-emerald-500 to-teal-600',
    amber: 'from-amber-500 to-orange-500',
    red: 'from-red-500 to-rose-600',
  };

  return (
    <div className="card p-5 relative overflow-hidden group hover:shadow-card-hover transition-shadow">
      <div className={`absolute top-0 right-0 w-24 h-24 -mr-6 -mt-6 rounded-full bg-gradient-to-br ${accents[accent]} opacity-[0.08] group-hover:opacity-[0.12] transition-opacity`} />
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{value ?? '—'}</p>
      {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
    </div>
  );
}
