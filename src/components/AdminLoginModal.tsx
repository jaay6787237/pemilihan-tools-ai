import React, { useEffect, useState } from 'react';
import { Lock, X } from 'lucide-react';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (token: string, username: string) => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        token?: string;
        username?: string;
        error?: string;
      };

      if (!response.ok || !data.token) {
        setErrorMsg(data.error || 'Username atau password Admin tidak valid.');
        return;
      }

      setPassword('');
      onSuccess(data.token, data.username || username.trim());
    } catch {
      setErrorMsg('Gagal terhubung ke server autentikasi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-[#0F172A]/65 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="editorial-card bg-[#FFFBF7] w-full max-w-md p-6 sm:p-7 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup modal login admin"
          className="absolute top-4 right-4 w-9 h-9 rounded-xl border-2 border-[#0F172A] bg-white hover:bg-slate-100 flex items-center justify-center text-[#0F172A] cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <span className="w-10 h-10 rounded-xl bg-[#0B66C3] border-2 border-[#0F172A] flex items-center justify-center text-white">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="admin-login-title"
              className="font-display text-xl font-extrabold text-[#0F172A]"
            >
              Login Mode Admin
            </h2>
            <p className="text-xs text-slate-600">
              Masuk untuk menambah atau menghapus alternatif tools AI tambahan.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-username"
              className="block text-xs font-bold text-[#0F172A] mb-1.5"
            >
              Username
            </label>
            <input
              id="admin-username"
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Masukkan username admin"
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0F172A] bg-white text-sm text-[#0F172A] focus-visible:outline-2 focus-visible:outline-[#0B66C3]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-bold text-[#0F172A] mb-1.5"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password admin"
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#0F172A] bg-white text-sm text-[#0F172A] focus-visible:outline-2 focus-visible:outline-[#0B66C3]"
            />
          </div>

          <p className="text-xs text-slate-600 bg-[#FFF1E8] border border-[#0F172A]/20 rounded-lg px-3 py-2">
            Kredensial demo bawaan: username <strong>admin</strong> / password{' '}
            <strong>admin123</strong>.
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="text-xs font-semibold text-red-700 bg-red-50 border-2 border-red-600 rounded-xl px-3.5 py-2.5"
            >
              {errorMsg}
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="editorial-button px-4 py-2.5 rounded-xl bg-white text-sm font-bold text-[#0F172A] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="editorial-button px-5 py-2.5 rounded-xl bg-[#F25C2A] hover:bg-[#D94A1C] disabled:opacity-60 text-white text-sm font-extrabold cursor-pointer"
            >
              {isSubmitting ? 'Memeriksa...' : 'Masuk Admin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
