import React, { useEffect, useState } from 'react';
import { KeyRound, ShieldCheck, X } from 'lucide-react';
import { ApiUnavailableError, fetchApiJson, hasExternalApi } from '../lib/api';

interface AdminPasscodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnlock: (token: string) => void;
}

const AdminPasscodeModal: React.FC<AdminPasscodeModalProps> = ({
  isOpen,
  onClose,
  onUnlock,
}) => {
  const [password, setPassword] = useState('');
  const [needsSetup, setNeedsSetup] = useState(false);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setPassword('');
    setError(null);

    if (!hasExternalApi()) {
      setChecking(false);
      setError(
        'Server passcode unlock requires deploying the /backend service and setting VITE_API_BASE_URL. You can still sign in with Google, Apple, or Email via Open Admin / Upload.'
      );
      return;
    }

    setChecking(true);
    fetchApiJson<{ needsSetup?: boolean }>('/api/admin/status')
      .then((data) => {
        setNeedsSetup(Boolean(data.needsSetup));
      })
      .catch((err) => {
        setError(
          err instanceof ApiUnavailableError
            ? 'Backend API not reachable. Check VITE_API_BASE_URL.'
            : 'Unable to check server admin status.'
        );
      })
      .finally(() => setChecking(false));
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || !hasExternalApi()) return;
    setBusy(true);
    setError(null);

    try {
      const endpoint = needsSetup ? '/api/admin/setup' : '/api/admin/verify';
      const data = await fetchApiJson<{
        token?: string;
        needsSetup?: boolean;
      }>(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      if (!data.token) {
        setError('Verification failed.');
        return;
      }

      setPassword('');
      onUnlock(data.token);
    } catch (err) {
      const payload = (err as { payload?: { needsSetup?: boolean } })?.payload;
      if (payload?.needsSetup) {
        setNeedsSetup(true);
      }
      setError(
        err instanceof Error
          ? err.message
          : 'Network error while verifying admin access.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Admin Access Verification"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-emerald-500/30 bg-[#0B111C] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                {needsSetup ? 'Claim Admin Access' : 'Admin Password Verification'}
              </h2>
              <p className="text-xs text-slate-400">
                {needsSetup
                  ? 'First-run setup: set your admin password to unlock editing.'
                  : 'Enter the admin password to edit files and manage content.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin verification"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="admin-passcode-input"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              {needsSetup ? 'Set Admin Password (8+ chars)' : 'Admin Password'}
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="admin-passcode-input"
                type="password"
                required
                autoFocus
                minLength={needsSetup ? 8 : 1}
                disabled={checking || busy}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                className="w-full rounded-xl border border-white/15 bg-slate-900 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
              />
            </div>
            {needsSetup && (
              <p className="mt-1.5 text-[11px] text-slate-400">
                Stored hashed on the server; configuring <span className="font-mono text-slate-300">ADMIN_PASSCODE</span> in Secrets overrides it anytime.
              </p>
            )}
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/15 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={checking || busy || !password}
              className="rounded-xl bg-gradient-to-r from-emerald-600 to-blue-600 px-5 py-2 text-xs font-semibold text-white hover:from-emerald-500 hover:to-blue-500 disabled:opacity-50 cursor-pointer"
            >
              {busy ? 'Verifying...' : needsSetup ? 'Set & Unlock Admin' : 'Unlock Admin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminPasscodeModal;
