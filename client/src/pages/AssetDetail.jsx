import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getAsset, getQRCode, updateAsset, deleteAsset } from '../api/services';
import Badge from '../components/ui/Badge';
import { STATUS_COLORS, formatStatus } from '../components/ui/statusColors';

const STATUS_OPTIONS = ['OPERATIONAL', 'UNDER_MAINTENANCE', 'CRITICAL', 'MISSING', 'DISPOSED'];

export default function AssetDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [asset, setAsset] = useState(null);
  const [qr, setQr] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [disposing, setDisposing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getAsset(id).then((r) => {
      setAsset(r.data);
      setForm({ status: r.data.status, notes: r.data.notes || '' });
    });
    getQRCode(id).then((r) => setQr(r.data.qrCode)).catch(() => {});
  }, [id]);

  async function handleSave() {
    setSaving(true);
    setError('');
    try {
      await updateAsset(id, form);
      const r = await getAsset(id);
      setAsset(r.data);
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save changes');
    } finally {
      setSaving(false);
    }
  }

  async function handleDispose() {
    const ok = window.confirm('Mark this asset as DISPOSED? This removes it from active inventory.');
    if (!ok) return;
    setDisposing(true);
    setError('');
    try {
      await deleteAsset(id);
      navigate('/assets');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not dispose asset');
    } finally {
      setDisposing(false);
    }
  }

  if (!asset) {
    return (
      <div className="page-shell">
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="h-8 w-8 rounded-full border-2 border-slate-200 border-t-brand-600 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell max-w-4xl">
      <Link
        to="/assets"
        className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-600 mb-6 transition-colors"
      >
        ← Back to inventory
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{asset.name}</h1>
            <Badge className={STATUS_COLORS[asset.status] || 'bg-slate-100 text-slate-600'}>
              {formatStatus(asset.status)}
            </Badge>
          </div>
          <p className="text-sm font-mono text-slate-500 mt-1">{asset.assetTag}</p>
        </div>
        <div className="flex items-center gap-3">
          {qr && (
            <div className="card p-2 shrink-0">
              <img src={qr} alt="QR code" className="w-24 h-24 rounded-lg" />
            </div>
          )}
          <button
            type="button"
            onClick={handleDispose}
            disabled={disposing}
            className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700 shadow-sm transition hover:bg-rose-100 disabled:opacity-50"
          >
            {disposing ? 'Disposing…' : 'Dispose'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 text-sm text-red-700 bg-red-50 border border-red-100 px-3 py-2.5 rounded-xl">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <InfoCard label="Brand / Model" value={`${asset.brand || '—'} ${asset.model || ''}`.trim()} />
        <InfoCard label="Serial number" value={asset.serialNumber || '—'} mono />
        <InfoCard label="Laboratory" value={asset.laboratory?.name || '—'} />
        <InfoCard label="Assigned to" value={asset.assignedPersonnel || '—'} />
        <InfoCard
          label="Purchase date"
          value={asset.purchaseDate ? new Date(asset.purchaseDate).toLocaleDateString() : '—'}
        />
        <InfoCard
          label="Next PM"
          value={asset.nextMaintenanceAt ? new Date(asset.nextMaintenanceAt).toLocaleDateString() : '—'}
        />
      </div>

      <div className="card p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-800">Status &amp; notes</h2>
          <button
            onClick={() => setEditing((e) => !e)}
            className="text-xs font-medium text-brand-600 hover:text-brand-700"
          >
            {editing ? 'Cancel' : 'Edit'}
          </button>
        </div>
        {editing ? (
          <div className="space-y-4">
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="input-field"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={3}
              placeholder="Add notes…"
              className="input-field resize-none"
            />
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        ) : (
          <p className="text-sm text-slate-600 leading-relaxed">{asset.notes || 'No notes on file.'}</p>
        )}
      </div>

      <div className="card p-6">
        <h2 className="text-sm font-semibold text-slate-800 mb-4">Maintenance history</h2>
        {asset.maintenanceLogs?.length === 0 ? (
          <p className="text-sm text-slate-400">No maintenance records yet</p>
        ) : (
          <div className="space-y-3">
            {asset.maintenanceLogs?.map((log) => (
              <div
                key={log.id}
                className="flex gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100"
              >
                <div className="shrink-0 w-1 rounded-full bg-brand-500 self-stretch min-h-[2rem]" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-slate-800">{log.type}</span>
                    <span className="text-xs text-slate-400">
                      {new Date(log.performedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-1">{log.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function InfoCard({ label, value, mono }) {
  return (
    <div className="card p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`mt-1 text-sm font-medium text-slate-800 ${mono ? 'font-mono' : ''}`}>{value}</p>
    </div>
  );
}
