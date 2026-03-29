import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle, ArrowRight, User, Mail, Lock, Phone } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Spinner } from '../components/Loader';
import toast from 'react-hot-toast';

const ROLES = [
  { value: 'USER',     label: 'Patient / User',  icon: '👤', desc: 'Trigger SOS & track ambulance',    color: '#42a5f5' },
  { value: 'DRIVER',   label: 'Ambulance Driver', icon: '🚑', desc: 'Accept dispatches & navigate',     color: '#00e676' },
  { value: 'HOSPITAL', label: 'Hospital Staff',   icon: '🏥', desc: 'Manage beds, ICU & resources',     color: '#ffab40' },
  { value: 'ADMIN',    label: 'Administrator',    icon: '⚙️', desc: 'Full system access & analytics',   color: '#ab47bc' },
];

const Register = () => {
  const { register } = useAuth();
  const navigate     = useNavigate();

  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '', role: 'USER',
  });
  const [showPwd, setShowPwd]         = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');

  const handleChange = (e) => {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
    setError('');
  };

  const validate = () => {
    if (!form.name || !form.email || !form.password) return 'Please fill in all required fields.';
    if (form.password.length < 8) return 'Password must be at least 8 characters.';
    if (form.password !== form.confirmPassword) return 'Passwords do not match.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true);
    try {
      const user = await register(form);
      toast.success(`Account created! Welcome, ${user.name} 🎉`);
      const routes = { USER: '/dashboard', DRIVER: '/driver', HOSPITAL: '/hospital', ADMIN: '/admin' };
      navigate(routes[user.role] || '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const pwdStrength = () => {
    const p = form.password;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 8)  s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  };
  const strength = pwdStrength();
  const strengthLabels  = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors  = ['', '#e53935', '#ffab40', '#42a5f5', '#00e676'];

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16"
         style={{ background: '#070b14' }}>

      {/* Background glow */}
      <div className="fixed inset-0 pointer-events-none"
           style={{ background: 'radial-gradient(ellipse 800px 600px at 50% 0%, rgba(229,57,53,0.06) 0%, transparent 70%)' }} />
      <div className="fixed inset-0 bg-grid-pattern bg-grid opacity-100 pointer-events-none" />

      <div className="relative z-10 w-full max-w-lg">

        {/* Header */}
        <div className="text-center mb-8 animate-slide-up opacity-0" style={{ animationFillMode: 'forwards' }}>
          <Link to="/" className="inline-flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-emergency-500 flex items-center justify-center"
                 style={{ boxShadow: '0 0 20px rgba(229,57,53,0.4)' }}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <rect x="8" y="2" width="4" height="16" rx="2" fill="white"/>
                <rect x="2" y="8" width="16" height="4" rx="2" fill="white"/>
              </svg>
            </div>
            <span className="font-display text-xl text-white">CEHIBS</span>
          </Link>
          <h1 className="font-display text-3xl text-white mb-2">Create Your Account</h1>
          <p className="text-surface-400 text-sm">
            Already registered?{' '}
            <Link to="/login" className="text-emergency-400 hover:text-emergency-300 font-medium transition-colors">
              Sign in here
            </Link>
          </p>
        </div>

        {/* Card */}
        <div className="card p-8 animate-slide-up opacity-0 delay-100" style={{ animationFillMode: 'forwards' }}>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl mb-5 text-sm animate-fade-in"
                 style={{ background: 'rgba(229,57,53,0.1)', border: '1px solid rgba(229,57,53,0.3)', color: '#ef5350' }}>
              <AlertCircle size={15} className="flex-shrink-0" /> {error}
            </div>
          )}

          {/* Role selector */}
          <div className="mb-5">
            <label className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-3 block">
              I am a…
            </label>
            <div className="grid grid-cols-2 gap-2">
              {ROLES.map((r) => (
                <button key={r.value} type="button"
                  onClick={() => setForm(p => ({ ...p, role: r.value }))}
                  className={`p-3 rounded-xl text-left transition-all duration-200 ${form.role === r.value ? 'ring-1' : ''}`}
                  style={{
                    background: form.role === r.value ? `${r.color}12` : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${form.role === r.value ? r.color + '40' : 'rgba(255,255,255,0.07)'}`,
                    ringColor: r.color,
                  }}>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-base">{r.icon}</span>
                    <span className="text-xs font-bold text-white">{r.label}</span>
                  </div>
                  <p className="text-xs leading-none" style={{ color: r.color, opacity: 0.8 }}>{r.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">

            {/* Name */}
            <div>
              <label className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-1.5 block">Full Name *</label>
              <div className="relative">
                <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-400 pointer-events-none" />
                <input name="name" type="text" required value={form.name} onChange={handleChange}
                  placeholder="Your full name" className="input-field" style={{ paddingLeft: 36 }} />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-1.5 block">Email *</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-400 pointer-events-none" />
                <input name="email" type="email" required value={form.email} onChange={handleChange}
                  placeholder="you@example.com" className="input-field" style={{ paddingLeft: 36 }} />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-1.5 block">Phone</label>
              <div className="relative">
                <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-400 pointer-events-none" />
                <input name="phone" type="tel" value={form.phone} onChange={handleChange}
                  placeholder="+91 98765 43210" className="input-field" style={{ paddingLeft: 36 }} />
              </div>
            </div>

            {/* Password grid */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-1.5 block">Password *</label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-400 pointer-events-none" />
                  <input name="password" type={showPwd ? 'text' : 'password'} required value={form.password} onChange={handleChange}
                    placeholder="Min. 8 chars" className="input-field" style={{ paddingLeft: 36, paddingRight: 36 }} />
                  <button type="button" onClick={() => setShowPwd(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-white">
                    {showPwd ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-surface-400 uppercase tracking-wider mb-1.5 block">Confirm *</label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-400 pointer-events-none" />
                  <input name="confirmPassword" type={showConfirm ? 'text' : 'password'} required value={form.confirmPassword} onChange={handleChange}
                    placeholder="Repeat password" className="input-field" style={{ paddingLeft: 36, paddingRight: 36 }} />
                  <button type="button" onClick={() => setShowConfirm(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-white">
                    {showConfirm ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Strength bar */}
            {form.password && (
              <div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${(strength / 4) * 100}%`, background: strengthColors[strength] }} />
                </div>
                <p className="text-xs mt-1" style={{ color: strengthColors[strength] }}>
                  {strengthLabels[strength]} password
                </p>
              </div>
            )}

            {/* Terms */}
            <label className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" required className="mt-0.5 w-4 h-4 rounded accent-emergency-500 flex-shrink-0" />
              <span className="text-xs text-surface-400 leading-relaxed">
                I agree to the{' '}
                <span className="text-emergency-400 hover:text-emergency-300 cursor-pointer">Terms of Service</span>
                {' '}and{' '}
                <span className="text-emergency-400 hover:text-emergency-300 cursor-pointer">Privacy Policy</span>
              </span>
            </label>

            {/* Submit */}
            <button type="submit" disabled={loading}
              className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-bold text-sm text-white mt-1 transition-all duration-200 disabled:opacity-60"
              style={{
                background: 'linear-gradient(135deg, #e53935, #c62828)',
                boxShadow: loading ? 'none' : '0 4px 20px rgba(229,57,53,0.4)',
              }}>
              {loading ? <Spinner size={18} color="white" /> : <>Create Account <ArrowRight size={16} /></>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
