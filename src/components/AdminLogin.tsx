import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Lock, Loader2 } from 'lucide-react';

export default function AdminLogin() {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });

      if (res.ok) {
        navigate('/admin');
      } else {
        setError('Invalid password');
      }
    } catch (err) {
      setError('Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-premium-bg)] p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-10 border border-[var(--color-premium-border)]"
      >
        <div className="w-16 h-16 bg-stone-50 rounded-2xl flex items-center justify-center mb-8 mx-auto border border-[var(--color-premium-border)]">
          <Lock className="w-6 h-6 text-[var(--color-premium-ink)]" />
        </div>
        
        <h1 className="text-3xl font-serif text-center text-[var(--color-premium-ink)] mb-3">
          Admin Portal
        </h1>
        <p className="text-center text-stone-500 mb-10 font-light">
          Enter your credentials to access the dashboard.
        </p>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold text-stone-400 uppercase tracking-widest mb-3">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 rounded-2xl border border-[var(--color-premium-border)] focus:ring-1 focus:ring-[var(--color-premium-ink)] focus:border-[var(--color-premium-ink)] transition-all bg-stone-50/50"
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <p className="text-red-500 text-sm text-center">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center py-4 px-6 bg-[var(--color-premium-ink)] text-white rounded-full hover:bg-black transition-all disabled:opacity-50 font-medium tracking-wide shadow-md hover:shadow-lg mt-4"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign In'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
