import React, { useState } from "react";
import { useAuth } from '@/lib/auth';
import { BarChart3, Eye, EyeOff, LogIn, Loader2 } from "lucide-react";

export default function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username, password);
    } catch (err) {
      setError(err.message || "Errore durante il login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-[#0a0e17] px-4"
      style={{ fontFamily: "inherit" }}
    >
      <style>{`
        .glass-login {
          background: rgba(15, 23, 42, 0.85);
          border: 1px solid rgba(255, 255, 255, 0.07);
          backdrop-filter: blur(24px);
        }
        .input-dark {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          color: #fff;
          transition: border-color 0.2s;
        }
        .input-dark:focus {
          outline: none;
          border-color: #00f5a0;
          box-shadow: 0 0 0 2px rgba(0, 245, 160, 0.12);
        }
        .btn-login {
          background: linear-gradient(135deg, #00f5a0, #00d4ff);
          color: #0a0e17;
          font-weight: 700;
          transition: opacity 0.2s, transform 0.1s;
        }
        .btn-login:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
        .btn-login:active:not(:disabled) { transform: translateY(0); }
        .btn-login:disabled { opacity: 0.5; cursor: not-allowed; }
      `}</style>

      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8 gap-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#00f5a0] to-[#00d4ff] flex items-center justify-center shadow-lg">
            <BarChart3 className="w-7 h-7 text-[#0a0e17]" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Trade<span className="text-[#00f5a0]">Journal</span>
            </h1>
            <p className="text-sm text-gray-500 mt-1">Accedi al tuo diario</p>
          </div>
        </div>

        {/* Card */}
        <div className="glass-login rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-5" autoComplete="on">
            {/* Username */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-widest">
                Utente
              </label>
              <input
                type="text"
                className="input-dark w-full rounded-xl px-4 py-3 text-sm"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
                disabled={loading}
                placeholder="username"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-widest">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  className="input-dark w-full rounded-xl px-4 py-3 pr-11 text-sm"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  disabled={loading}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <p className="text-[#ff4757] text-sm text-center bg-[#ff4757]/10 rounded-xl py-2.5 px-4 border border-[#ff4757]/20">
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              className="btn-login w-full rounded-xl py-3 flex items-center justify-center gap-2 text-sm"
              disabled={loading || !username || !password}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              {loading ? "Accesso in corso…" : "Accedi"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
