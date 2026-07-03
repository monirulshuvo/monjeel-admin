"use client";
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import {
  Mail, Lock, Eye, EyeOff, Loader2, ShieldCheck,
  ArrowRight, AlertCircle,
} from 'lucide-react';
import useAuthStore from '@/store/useAuthStore';
import { api } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('from') || '/';

  const { login, isAuthenticated, _hasHydrated } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (_hasHydrated && isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [_hasHydrated, isAuthenticated, router, redirectTo]);

  const validate = () => {
    const newErrors = {};
    if (!email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!password.trim()) newErrors.password = 'Password is required';
    else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const result = await api.post('/admin/auth/login', { email, password });

      if (result.success) {
        login(result.user, result.token);
        toast.success(`Welcome back, ${result.user.name}!`);
        router.replace(redirectTo);
      } else {
        toast.error(result.message || 'Login failed');
      }
    } catch {
      toast.error('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="flex flex-col items-center mb-10">
          <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
            <ShieldCheck size={26} className="text-emerald-400" strokeWidth={2.5} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Bonolota Admin
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Sign in to your account
          </p>
        </div>

        {/* Form */}
        <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">

            {/* Email */}
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-2 tracking-wider">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  strokeWidth={2.5}
                  className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                    errors.email ? 'text-rose-500' : 'text-slate-400'
                  }`}
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors({ ...errors, email: '' });
                  }}
                  placeholder="name@company.com"
                  autoFocus
                  className={`w-full pl-11 pr-4 py-3 bg-slate-50 border-2 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:bg-white ${
                    errors.email
                      ? 'border-rose-300 focus:border-rose-500'
                      : 'border-slate-200 focus:border-emerald-500'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="flex items-center gap-1.5 text-xs text-rose-600 mt-2 font-medium">
                  <AlertCircle size={12} />
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold uppercase text-slate-600 tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => toast.info('Contact super admin to reset password')}
                  className="text-xs font-bold text-emerald-600 hover:text-emerald-700"
                >
                  Forgot?
                </button>
              </div>
              <div className="relative">
                <Lock
                  size={16}
                  strokeWidth={2.5}
                  className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                    errors.password ? 'text-rose-500' : 'text-slate-400'
                  }`}
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: '' });
                  }}
                  placeholder="Enter your password"
                  className={`w-full pl-11 pr-12 py-3 bg-slate-50 border-2 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 transition focus:outline-none focus:bg-white ${
                    errors.password
                      ? 'border-rose-300 focus:border-rose-500'
                      : 'border-slate-200 focus:border-emerald-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="flex items-center gap-1.5 text-xs text-rose-600 mt-2 font-medium">
                  <AlertCircle size={12} />
                  {errors.password}
                </p>
              )}
            </div>

            {/* Remember Me */}
            <label className="flex items-center gap-3 cursor-pointer group select-none mt-1">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="peer sr-only"
                />
                <div className="w-5 h-5 bg-white border-2 border-slate-300 rounded-md transition peer-checked:bg-emerald-500 peer-checked:border-emerald-500 group-hover:border-emerald-400 flex items-center justify-center">
                  <svg
                    className={`w-3 h-3 text-white transition ${
                      rememberMe ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
              <span className="text-sm font-medium text-slate-700">
                Remember me
              </span>
            </label>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm py-3.5 rounded-xl transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-center gap-2 mt-6 text-xs text-slate-400">
          <ShieldCheck size={12} className="text-emerald-500" />
          <span>Protected by enterprise-grade security</span>
        </div>

        <p className="text-center text-xs text-slate-400 mt-3">
          © {new Date().getFullYear()} Bonolota Admin
        </p>
      </div>
    </div>
  );
}