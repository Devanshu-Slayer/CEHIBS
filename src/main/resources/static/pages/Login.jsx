import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle, ArrowRight, Lock, Mail } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Spinner } from '../components/Loader';
import toast from 'react-hot-toast';

const Login = () => {
  const { login } = useAuth();
  const navigate  = useNavigate();

  const [form, setForm]       = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleChange = (e) => {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { setError('Please fill in all fields.'); return; }
    setLoading(true);
    try {
      const user = await login(form);
      toast.success(`Welcome back, ${user.name}!`);
      const routes = { USER: '/dashboard', DRIVER: '/driver', HOSPITAL: '/hospital', ADMIN: '/admin' };
      navigate(routes[user.role] || '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /* Demo quick-login */
  const demoLogin = async (role) => {
    const demos = {
      USER:     { email: 'user@cehibs.com',     password: 'demo1234' },
      DRIVER:   { email: 'driver@cehibs.com',   password: 'demo1234' },
      HOSPITAL: { email: 'hospital@cehibs.com', password: 'demo1234' },
      ADMIN:    { email: 'admin@cehibs.com',    password: 'demo1234' },
    };
    setForm(demos[role]);
    setLoading(true);
    try {
      const user = await login(demos[role]);
      toast.success(`Demo login as ${role}`);
      const routes = { USER: '/dashboard', DRIVER: '/driver', HOSPITAL: '/hospital', ADMIN: '/admin' };
      navigate(routes[role] || '/dashboard');
    } catch {
      /* backend might not have demo users, just prefill form */
      setForm(demos[role]);
      toast('Demo credentials prefilled — connect your backend!', { icon: 'ℹ️' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: '#070b14' }}>

      {/* ── Left panel — decorative ─────────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col items-center justify-center overflow-hidden p-16"
           style={{ background: 'linear-gradient(135deg, #0d1220 0%, #111827 100%)' }}>

        {/* Grid */}
        <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-100" />

        {/* Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none"
             style={{ background: 'radial-gradient(ellipse, rgba(229,57,53,0.12) 0%, transparent 65%)' }} />

        <div className="relative z-10 text-center max-w-sm">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <div className="w-20 h-20 rounded-3xl flex items-center justify-center animate-glow-pulse"
                 style={{ background: 'linear-gradient(135deg, #e53935, #b71c1c)', boxShadow: '0 0 40px rgba(229,57,53,0.4)' }}>
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <rect x="16" y="4"  width="8" height="32" rx="4" fill="white"/>
                <rect x="4"  y="16" width="32" height="8"  rx="4" fill="white"/>
              </svg>
            </div>
          </div>

          <h1 className="font-display text-4xl text-white mb-3">
            Welcome to<br/><span className="text-gradient-red">CEHIBS</span>
          </h1>
          <p className="text-surface-300 text-sm leading-relaxed mb-10">
            Centralized Emergency Healthcare Integrated Booking System.
            Connecting lives to care in real-time.
          </p>

          {/* Feature pills */}
          {[
            { icon: '⚡', text: '10-second ambulance dispatch' },
            { icon: '🗺', text: 'Real-time GPS tracking' },
            { icon: '🏥', text: 'Smart hospital routing' },
            { icon: '🔒', text: 'Secure JWT authentication' },
          ].map(({ icon, text }) => (
            <div key={text} className="flex items-center gap-3 mb-3 text-left p-3 rounded-xl"
                 style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <span className="text-lg">{icon}</span>
              <span className="text-surface-300 text-sm">{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right panel — form ──────────────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">

        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-2xl bg-emergency-500 flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <rect x="8" y="2" width="4" height="16" rx="2" fill="white"/>
              <rect x="2" y="8" width="16" height="4" rx="2" fill="white"/>
            </svg>
          </div>
          <span className="font-display text-xl text-white">CEHIBS</span>
        </div>

        <div className="w-full max-w-sm">
          <h2 className="font-display text-3xl text-white mb-1 animate-slide-up opacity-0"
              style={{ animationFillMode: 'forwards' }}>
            Sign In
          </h2>
          <p className="text-surface-400 text-sm mb-8 animate-slide-up opacity-0 delay-100"
             style={{ animationFillMode: 'forwards' }}>
            Don't have an account?{' '}
            <Link to="/register" className="text-emergency-400 hover:text-emergency-300 font-medium transition-colors">
              Create one free
            </Link>
          </p>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl mb-5 text-sm animate-slide-up opacity-0"
                 style={{ animationFillMode: 'forwards', background: 'rgba(229,57,53,0.1)', border: '1px solid rgba(229,57,53,0.3)', color: '#ef5350' }}>
              <AlertCircle size={15} className="flex-shrink-0" /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">

            {/* Email */}
            <div className="animate-slide-up opacity-0 delay-200" style={{ animationFillMode: 'forwards' }}>
              <label className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-1.5 block">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-400 pointer-events-none" />
                <input
                  name="email" type="email" required
                  value={form.email} onChange={handleChange}
                  placeholder="you@example.com"
                  className="input-field"
                  style={{ paddingLeft: 36 }}
                />
              </div>
            </div>

            {/* Password */}
            <div className="animate-slide-up opacity-0 delay-300" style={{ animationFillMode: 'forwards' }}>
              <label className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-1.5 block">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-400 pointer-events-none" />
                <input
                  name="password" type={showPwd ? 'text' : 'password'} required
                  value={form.password} onChange={handleChange}
                  placeholder="••••••••"
                  className="input-field"
                  style={{ paddingLeft: 36, paddingRight: 40 }}
                />
                <button type="button" onClick={() => setShowPwd(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-white transition-colors">
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Remember / Forgot */}
            <div className="flex items-center justify-between animate-slide-up opacity-0 delay-300" style={{ animationFillMode: 'forwards' }}>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded accent-emergency-500" />
                <span className="text-sm text-surface-400">Remember me</span>
              </label>
              <button type="button" className="text-sm text-emergency-400 hover:text-emergency-300 transition-colors">
                Forgot password?
              </button>
            </div>

            {/* Submit */}
            <button
              type="submit" disabled={loading}
              className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-bold text-sm text-white mt-2 transition-all duration-200 animate-slide-up opacity-0 delay-400 disabled:opacity-60"
              style={{
                animationFillMode: 'forwards',
                background: 'linear-gradient(135deg, #e53935, #c62828)',
                boxShadow: loading ? 'none' : '0 4px 20px rgba(229,57,53,0.4)',
              }}>
              {loading ? <Spinner size={18} color="white" /> : <>Sign In <ArrowRight size={16} /></>}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6 animate-slide-up opacity-0 delay-500" style={{ animationFillMode: 'forwards' }}>
            <div className="flex-1 h-px bg-surface-600" />
            <span className="text-xs text-surface-500">Quick demo access</span>
            <div className="flex-1 h-px bg-surface-600" />
          </div>

          {/* Demo logins */}
          <div className="grid grid-cols-2 gap-2 animate-slide-up opacity-0 delay-500" style={{ animationFillMode: 'forwards' }}>
            {[
              { role: 'USER',     label: '👤 User',     color: '#42a5f5' },
              { role: 'DRIVER',   label: '🚑 Driver',   color: '#00e676' },
              { role: 'HOSPITAL', label: '🏥 Hospital', color: '#ffab40' },
              { role: 'ADMIN',    label: '⚙️ Admin',    color: '#ab47bc' },
            ].map(({ role, label, color }) => (
              <button key={role} onClick={() => demoLogin(role)}
                className="py-2.5 rounded-xl text-xs font-semibold transition-all duration-200"
                style={{
                  background: `${color}12`,
                  border: `1px solid ${color}25`,
                  color,
                }}
                onMouseEnter={e => e.currentTarget.style.background = `${color}22`}
                onMouseLeave={e => e.currentTarget.style.background = `${color}12`}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
