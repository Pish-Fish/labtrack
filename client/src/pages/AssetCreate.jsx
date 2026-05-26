import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../components/ui/PageHeader';
import { createAsset, getLaboratories } from '../api/services';

const ASSET_TYPES = [
  'DESKTOP_PC',
  'LAPTOP',
  'MONITOR',
  'PRINTER',
  'PROJECTOR',
  'NETWORKING',
  'SERVER',
  'AIR_CONDITIONER',
  'SMART_TV',
  'LABORATORY_TOOL',
  'FURNITURE',
  'OTHER',
];

const STATUSES = ['OPERATIONAL', 'UNDER_MAINTENANCE', 'CRITICAL', 'MISSING', 'DISPOSED'];

export default function AssetCreate() {
  const navigate = useNavigate();
  const [laboratories, setLaboratories] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    assetTag: '',
    name: '',
    type: 'DESKTOP_PC',
    status: 'OPERATIONAL',
    brand: '',
    model: '',
    serialNumber: '',
    laboratoryId: '',
    nextMaintenanceAt: '',
    assignedPersonnel: '',
    notes: '',
  });

  useEffect(() => {
    getLaboratories()
      .then((r) => setLaboratories(r.data))
      .catch(() => setLaboratories([]));
  }, []);

  const payload = useMemo(() => {
    const trimOrUndef = (v) => {
      const t = (v ?? '').toString().trim();
      return t.length ? t : undefined;
    };

    return {
      assetTag: trimOrUndef(form.assetTag),
      name: trimOrUndef(form.name),
      type: form.type,
      status: form.status,
      brand: trimOrUndef(form.brand),
      model: trimOrUndef(form.model),
      serialNumber: trimOrUndef(form.serialNumber),
      laboratoryId: trimOrUndef(form.laboratoryId),
      nextMaintenanceAt: trimOrUndef(form.nextMaintenanceAt),
      assignedPersonnel: trimOrUndef(form.assignedPersonnel),
      notes: trimOrUndef(form.notes),
    };
  }, [form]);

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await createAsset(payload);
      navigate(`/assets/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create asset');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-shell max-w-4xl">
      <div className="mb-6">
        <Link
          to="/assets"
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-600 transition-colors"
        >
          ← Back to inventory
        </Link>
      </div>

      <PageHeader
        title="Add asset"
        description="Create a new asset record. A QR code is generated automatically after creation."
      />

      <div className="card p-6">
        {error && (
          <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-100 px-3 py-2.5 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-1">
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Asset tag *</label>
            <input
              className="input-field"
              value={form.assetTag}
              onChange={(e) => setForm((f) => ({ ...f, assetTag: e.target.value }))}
              placeholder="PC-CY01-034"
              required
            />
          </div>

          <div className="sm:col-span-1">
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Name *</label>
            <input
              className="input-field"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Desktop PC"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Type *</label>
            <select
              className="input-field"
              value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
            >
              {ASSET_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Status</label>
            <select
              className="input-field"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Brand</label>
            <input
              className="input-field"
              value={form.brand}
              onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
              placeholder="HP"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Model</label>
            <input
              className="input-field"
              value={form.model}
              onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))}
              placeholder="EliteDesk 800"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Serial number</label>
            <input
              className="input-field"
              value={form.serialNumber}
              onChange={(e) => setForm((f) => ({ ...f, serialNumber: e.target.value }))}
              placeholder="SN123..."
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Laboratory</label>
            <select
              className="input-field"
              value={form.laboratoryId}
              onChange={(e) => setForm((f) => ({ ...f, laboratoryId: e.target.value }))}
            >
              <option value="">Unassigned</option>
              {laboratories.map((lab) => (
                <option key={lab.id} value={lab.id}>
                  {lab.name} ({lab.building} {lab.room})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Next PM</label>
            <input
              type="date"
              className="input-field"
              value={form.nextMaintenanceAt}
              onChange={(e) => setForm((f) => ({ ...f, nextMaintenanceAt: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Assigned to</label>
            <input
              className="input-field"
              value={form.assignedPersonnel}
              onChange={(e) => setForm((f) => ({ ...f, assignedPersonnel: e.target.value }))}
              placeholder="Lab Custodian"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Notes</label>
            <textarea
              className="input-field resize-none"
              rows={3}
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Optional notes…"
            />
          </div>

          <div className="sm:col-span-2 flex items-center justify-end gap-2 pt-2">
            <Link to="/assets" className="btn-secondary">
              Cancel
            </Link>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Creating…' : 'Create asset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

