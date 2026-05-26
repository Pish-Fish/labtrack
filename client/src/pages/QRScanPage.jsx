import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { getAsset, getQRCode } from '../api/services';
import PageHeader from '../components/ui/PageHeader';
import Badge from '../components/ui/Badge';
import { STATUS_COLORS, formatStatus } from '../components/ui/statusColors';

async function releaseScanner(scanner) {
  if (!scanner) return;
  try {
    if (scanner.isScanning) {
      await scanner.stop();
    }
  } catch {
    // Scanner may not have finished starting yet
  }
  try {
    scanner.clear();
  } catch {
    // DOM may already be cleared
  }
}

export default function QRScanPage() {
  const [scanning, setScanning] = useState(false);
  const [asset, setAsset] = useState(null);
  const [previewQR, setPreviewQR] = useState(null);
  const [error, setError] = useState('');
  const scannerRef = useRef(null);
  const navigate = useNavigate();

  const handleScan = useCallback(async (decoded) => {
    setScanning(false);
    setError('');

    try {
      const parsed = JSON.parse(decoded);
      const { data } = await getAsset(parsed.assetId);
      setAsset(data);
      const qr = await getQRCode(parsed.assetId);
      setPreviewQR(qr.data.qrCode);
    } catch {
      setError('Could not look up this asset. Check the QR code and try again.');
      setAsset(null);
    }
  }, []);

  useEffect(() => {
    if (!scanning) return;

    let cancelled = false;
    const scanner = new Html5Qrcode('qr-reader');
    scannerRef.current = scanner;

    const startPromise = scanner
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decoded) => {
          if (!cancelled) handleScan(decoded);
        }
      )
      .catch(() => {
        if (!cancelled) setError('Camera access denied. Please allow camera permissions.');
      });

    return () => {
      cancelled = true;
      const active = scannerRef.current;
      scannerRef.current = null;

      (async () => {
        try {
          await startPromise;
        } catch {
          // start failed — nothing to stop
        }
        await releaseScanner(active);
      })();
    };
  }, [scanning, handleScan]);

  function toggleScanning() {
    setScanning((s) => !s);
    if (scanning) {
      setAsset(null);
      setPreviewQR(null);
    }
    setError('');
  }

  return (
    <div className="page-shell max-w-5xl">
      <PageHeader
        title="QR Scanner"
        description="Scan LabTrack asset QR tags using your camera."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-sm font-semibold text-slate-800 mb-1">Scan asset tag</h2>
          <p className="text-xs text-slate-500 mb-4">Point your camera at a LabTrack QR label</p>

          <div
            id="qr-reader"
            className="w-full rounded-xl overflow-hidden bg-slate-100 ring-1 ring-slate-200"
            style={{ minHeight: 220 }}
          />

          {error && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2 mt-3">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={toggleScanning}
            className={`mt-4 w-full py-2.5 rounded-xl text-sm font-medium transition ${
              scanning
                ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100'
                : 'btn-primary'
            }`}
          >
            {scanning ? 'Stop scanning' : 'Start camera scan'}
          </button>
        </div>

        <div className="card p-6">
          <h2 className="text-sm font-semibold text-slate-800 mb-1">Scan result</h2>
          <p className="text-xs text-slate-500 mb-4">Asset details appear here after a successful scan</p>

          {!asset && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-3">
                <svg className="w-7 h-7 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2M7 12h10" />
                </svg>
              </div>
              <p className="text-sm text-slate-400">Waiting for scan…</p>
            </div>
          )}

          {asset && (
            <div className="space-y-4">
              {previewQR && (
                <div className="flex justify-center">
                  <img src={previewQR} alt="QR Code" className="w-28 h-28 rounded-xl ring-1 ring-slate-200" />
                </div>
              )}
              <dl className="space-y-3 text-sm">
                {[
                  ['Asset tag', asset.assetTag, true],
                  ['Name', asset.name],
                  ['Status', formatStatus(asset.status)],
                  ['Laboratory', asset.laboratory?.name || '—'],
                  [
                    'Next PM',
                    asset.nextMaintenanceAt
                      ? new Date(asset.nextMaintenanceAt).toLocaleDateString()
                      : '—',
                  ],
                ].map(([label, value, mono]) => (
                  <div key={label} className="flex justify-between gap-4 py-2 border-b border-slate-100 last:border-0">
                    <dt className="text-slate-500 shrink-0">{label}</dt>
                    <dd
                      className={`font-medium text-slate-800 text-right ${mono ? 'font-mono text-xs' : ''}`}
                    >
                      {label === 'Status' ? (
                        <Badge className={STATUS_COLORS[asset.status]}>{value}</Badge>
                      ) : (
                        value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
              <button
                type="button"
                onClick={() => navigate(`/assets/${asset.id}`)}
                className="btn-primary w-full mt-2"
              >
                View full record →
              </button>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
