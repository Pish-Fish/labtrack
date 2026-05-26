import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { login } from '../api/services';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { saveLogin } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await login({ email, password });
      saveLogin(data.token, data.user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 relative bg-surface-sidebar overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-600/20 via-transparent to-indigo-900/30" />
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full bg-indigo-500/15 blur-3xl" />
        <div className="relative z-10 flex flex-col justify-center p-12 xl:p-16">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center mb-8 shadow-xl shadow-brand-900/40">
            <span className="text-white font-bold">LT</span>
          </div>
          <h2 className="text-3xl font-semibold text-white tracking-tight max-w-md">
            Laboratory asset tracking, simplified
          </h2>
          <p className="mt-4 text-slate-400 text-sm leading-relaxed max-w-sm">
            Monitor equipment, schedule preventive maintenance, scan QR tags, and keep a full audit trail — built for University of San Agustin labs.
          </p>
          <ul className="mt-10 space-y-3 text-sm text-slate-300">
            {['Real-time inventory & status', 'QR-based asset lookup', 'Maintenance scheduling', 'Compliance audit logs'].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-400" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 bg-surface">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
              <span className="text-white text-sm font-bold">LT</span>
            </div>
            <div>
              <p className="font-semibold text-slate-900">LabTrack</p>
              <p className="text-xs text-slate-500">USA Asset Management</p>
            </div>
          </div>

          <div className="card p-8">
            <h1 className="text-xl font-semibold text-slate-900">Welcome back</h1>
            <p className="text-sm text-slate-500 mt-1 mb-6">Sign in to your account</p>

            {error && (
              <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-100 px-3 py-2.5 rounded-xl">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                  placeholder="admin@usa.edu.ph"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field"
                  placeholder="••••••••"
                  required
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            <div className="mt-6 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-xs font-medium text-slate-600">Demo credentials</p>
              <p className="text-xs text-slate-500 mt-0.5 font-mono">admin@usa.edu.ph / admin1234</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
