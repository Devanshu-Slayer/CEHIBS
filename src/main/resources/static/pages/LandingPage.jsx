import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Shield, Clock, MapPin, ChevronRight, Star, ArrowRight, Zap, Heart, Users } from 'lucide-react';
import Navbar from '../components/Navbar';
import Chatbot from '../components/Chatbot';

/* ── Particle background ──────────────────────────────────────── */
const ParticleCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let particles = [];

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.5 + 0.3,
        dx: (Math.random() - 0.5) * 0.3,
        dy: (Math.random() - 0.5) * 0.3,
        opacity: Math.random() * 0.4 + 0.1,
        color: Math.random() > 0.7 ? '#e53935' : '#1976d2',
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.fill();
        p.x += p.dx; p.y += p.dy;
        if (p.x < 0 || p.x > canvas.width)  p.dx *= -1;
        if (p.y < 0 || p.y > canvas.height)  p.dy *= -1;
      });
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }} />;
};

/* ── Feature card ─────────────────────────────────────────────── */
const FeatureCard = ({ icon: Icon, title, desc, color, delay }) => (
  <div className="card card-hover p-6 animate-slide-up opacity-0"
       style={{ animationDelay: delay, animationFillMode: 'forwards' }}>
    <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
         style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
      <Icon size={22} style={{ color }} />
    </div>
    <h3 className="font-display text-lg text-white mb-2">{title}</h3>
    <p className="text-surface-300 text-sm leading-relaxed">{desc}</p>
  </div>
);

/* ── Stat pill ────────────────────────────────────────────────── */
const StatPill = ({ value, label, color }) => (
  <div className="flex flex-col items-center p-5 rounded-2xl"
       style={{ background: `${color}0d`, border: `1px solid ${color}22` }}>
    <span className="font-display text-3xl font-bold" style={{ color }}>{value}</span>
    <span className="text-surface-400 text-xs mt-1 text-center">{label}</span>
  </div>
);

/* ── Step card ────────────────────────────────────────────────── */
const StepCard = ({ num, title, desc, active }) => (
  <div className={`relative flex gap-4 p-5 rounded-2xl transition-all duration-300 ${active ? 'glass-red' : ''}`}>
    <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm"
         style={{
           background: active ? 'linear-gradient(135deg,#e53935,#c62828)' : 'rgba(255,255,255,0.06)',
           color: active ? 'white' : '#8892a4',
           border: active ? 'none' : '1px solid rgba(255,255,255,0.1)',
         }}>
      {num}
    </div>
    <div>
      <h4 className="text-white font-semibold text-sm mb-1">{title}</h4>
      <p className="text-surface-400 text-xs leading-relaxed">{desc}</p>
    </div>
  </div>
);

/* ── Main LandingPage ─────────────────────────────────────────── */
const LandingPage = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [counter, setCounter] = useState({ calls: 0, ambulances: 0, saved: 0 });

  /* Animate counters */
  useEffect(() => {
    const targets = { calls: 24800, ambulances: 312, saved: 18600 };
    const duration = 2000;
    const steps = 60;
    const interval = duration / steps;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const pct = step / steps;
      setCounter({
        calls:      Math.round(targets.calls * pct),
        ambulances: Math.round(targets.ambulances * pct),
        saved:      Math.round(targets.saved * pct),
      });
      if (step >= steps) clearInterval(timer);
    }, interval);
    return () => clearInterval(timer);
  }, []);

  /* Cycle steps */
  useEffect(() => {
    const t = setInterval(() => setActiveStep(s => (s + 1) % 5), 2500);
    return () => clearInterval(t);
  }, []);

  const features = [
    { icon: Zap,      title: 'Instant Dispatch',   color: '#ffab40', delay: '0.1s',
      desc: 'Haversine-powered algorithm finds and dispatches the nearest available ambulance in under 10 seconds.' },
    { icon: MapPin,   title: 'Live GPS Tracking',  color: '#42a5f5', delay: '0.2s',
      desc: 'Real-time WebSocket updates stream driver location to the patient dashboard every 5 seconds.' },
    { icon: Activity, title: 'Smart Hospital Routing', color: '#00e676', delay: '0.3s',
      desc: 'Hospitals are ranked by bed availability, ICU capacity, oxygen levels, and distance.' },
    { icon: Shield,   title: 'Secure & Private',   color: '#ab47bc', delay: '0.4s',
      desc: 'JWT authentication with role-based access ensures only verified parties see critical data.' },
    { icon: Clock,    title: 'ETA & Notifications', color: '#e53935', delay: '0.5s',
      desc: 'Hospitals receive pre-arrival notifications so emergency staff are prepared before you arrive.' },
    { icon: Heart,    title: 'Complete Care Cycle', color: '#f06292', delay: '0.6s',
      desc: 'From SOS trigger to discharge, every step is tracked, documented, and billed automatically.' },
  ];

  const steps = [
    { title: 'Press SOS',            desc: 'Hold the SOS button for 1.5 seconds to trigger emergency dispatch.' },
    { title: 'Ambulance Dispatched', desc: 'Nearest driver receives alert and accepts within seconds.' },
    { title: 'Live Tracking',        desc: 'Track your ambulance in real-time on an interactive map.' },
    { title: 'Hospital Selected',    desc: 'System picks best hospital with available ICU/bed resources.' },
    { title: 'Receipt Generated',    desc: 'Itemized billing receipt is generated automatically post-trip.' },
  ];

  return (
    <div className="min-h-screen bg-surface-900 overflow-x-hidden">
      <Navbar />

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-4 overflow-hidden">
        <ParticleCanvas />

        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }}>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full"
               style={{ background: 'radial-gradient(ellipse, rgba(229,57,53,0.12) 0%, transparent 70%)' }} />
          <div className="absolute top-1/3 right-1/4 w-64 h-64 rounded-full"
               style={{ background: 'radial-gradient(ellipse, rgba(25,118,210,0.08) 0%, transparent 70%)' }} />
        </div>

        {/* Grid lines */}
        <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-100 pointer-events-none" style={{ zIndex: 0 }} />

        <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 animate-fade-in"
               style={{ background: 'rgba(229,57,53,0.1)', border: '1px solid rgba(229,57,53,0.25)' }}>
            <span className="w-2 h-2 rounded-full bg-emergency-500 animate-pulse" />
            <span className="text-emergency-400 text-xs font-semibold tracking-wider uppercase">Emergency Response Platform</span>
          </div>

          {/* Headline */}
          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl text-white leading-tight mb-4 animate-slide-up opacity-0 delay-100"
              style={{ animationFillMode: 'forwards' }}>
            Emergency Care,<br />
            <span className="text-gradient-red">Seconds Away.</span>
          </h1>

          <p className="text-surface-300 text-lg max-w-xl leading-relaxed mb-10 animate-slide-up opacity-0 delay-200"
             style={{ animationFillMode: 'forwards' }}>
            CEHIBS connects patients, ambulances, and hospitals in real-time.
            One press saves a life.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-wrap gap-4 justify-center animate-slide-up opacity-0 delay-300"
               style={{ animationFillMode: 'forwards' }}>
            <Link to="/register"
              className="flex items-center gap-2 px-7 py-3.5 rounded-2xl text-white font-bold text-sm transition-all duration-200"
              style={{
                background: 'linear-gradient(135deg, #e53935, #c62828)',
                boxShadow: '0 4px 20px rgba(229,57,53,0.45)',
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
              Get Emergency Access <ArrowRight size={16} />
            </Link>
            <Link to="/login"
              className="flex items-center gap-2 px-7 py-3.5 rounded-2xl text-white font-semibold text-sm transition-all duration-200"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}>
              Sign In <ChevronRight size={16} />
            </Link>
          </div>

          {/* Trust line */}
          <div className="flex items-center gap-2 mt-8 animate-fade-in delay-500 opacity-0"
               style={{ animationFillMode: 'forwards' }}>
            {[1,2,3,4,5].map(i => <Star key={i} size={14} fill="#ffab40" color="#ffab40" />)}
            <span className="text-surface-400 text-sm ml-2">Trusted by <strong className="text-white">50,000+</strong> users</span>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce opacity-50 z-10">
          <span className="text-xs text-surface-400 uppercase tracking-widest">Scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-surface-400 to-transparent" />
        </div>
      </section>

      {/* ── Stats strip ──────────────────────────────────────── */}
      <section className="py-12 border-y border-surface-600"
               style={{ background: 'rgba(255,255,255,0.02)' }}>
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-3 gap-6">
          <StatPill value={`${(counter.calls/1000).toFixed(1)}k+`} label="SOS Calls Handled" color="#e53935" />
          <StatPill value={counter.ambulances+'+'} label="Active Ambulances" color="#42a5f5" />
          <StatPill value={`${(counter.saved/1000).toFixed(1)}k+`} label="Lives Saved" color="#00e676" />
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────── */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <p className="text-emergency-500 text-xs font-bold uppercase tracking-widest mb-3">Capabilities</p>
          <h2 className="font-display text-4xl text-white mb-4">Everything You Need<br/>in a Crisis</h2>
          <p className="text-surface-300 max-w-xl mx-auto text-sm leading-relaxed">
            Built for speed, reliability, and clarity when every second matters.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => <FeatureCard key={f.title} {...f} />)}
        </div>
      </section>

      {/* ── How it Works ─────────────────────────────────────── */}
      <section className="py-20 px-6"
               style={{ background: 'linear-gradient(180deg, transparent, rgba(229,57,53,0.03), transparent)' }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-emergency-500 text-xs font-bold uppercase tracking-widest mb-3">Process</p>
            <h2 className="font-display text-4xl text-white">From SOS to Safety<br/>in 5 Steps</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-10 items-center">
            {/* Steps list */}
            <div className="flex flex-col gap-3">
              {steps.map((s, i) => (
                <div key={i} onClick={() => setActiveStep(i)} className="cursor-pointer">
                  <StepCard num={i + 1} title={s.title} desc={s.desc} active={activeStep === i} />
                </div>
              ))}
            </div>

            {/* Visual phone mockup */}
            <div className="flex justify-center">
              <div className="relative w-64">
                {/* Phone frame */}
                <div className="rounded-3xl overflow-hidden border-2 border-surface-500 shadow-2xl"
                     style={{ background: 'linear-gradient(180deg, #0d1220 0%, #111827 100%)' }}>
                  {/* Status bar */}
                  <div className="flex justify-between items-center px-5 py-3 border-b border-surface-600">
                    <span className="text-xs text-surface-400">09:41</span>
                    <div className="flex gap-1">
                      <div className="w-2 h-2 rounded-full bg-emergency-500 animate-pulse" />
                      <Users size={12} className="text-surface-400" />
                    </div>
                  </div>

                  {/* Map area */}
                  <div className="h-32 relative"
                       style={{ background: 'linear-gradient(135deg, #0d1a2d 0%, #1a2d45 100%)' }}>
                    {/* Fake map grid */}
                    {[...Array(8)].map((_, i) => (
                      <div key={i} className="absolute border-surface-600"
                           style={{ top: `${i*14}%`, left: 0, right: 0, height: 1, background: 'rgba(255,255,255,0.04)' }} />
                    ))}
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="absolute"
                           style={{ left: `${i*17}%`, top: 0, bottom: 0, width: 1, background: 'rgba(255,255,255,0.04)' }} />
                    ))}
                    {/* User dot */}
                    <div className="absolute w-4 h-4 rounded-full bg-accent-500 border-2 border-white"
                         style={{ top: '50%', left: '45%', transform: 'translate(-50%,-50%)', boxShadow: '0 0 10px rgba(25,118,210,0.7)' }}>
                      <div className="absolute inset-0 rounded-full bg-accent-500 animate-ping opacity-50" />
                    </div>
                    {/* Ambulance dot */}
                    <div className="absolute w-3.5 h-3.5 rounded-full bg-emergency-500 border-2 border-white"
                         style={{ top: '25%', left: '65%', transform: 'translate(-50%,-50%)', boxShadow: '0 0 8px rgba(229,57,53,0.7)' }} />
                  </div>

                  {/* Status card */}
                  <div className="px-4 py-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-white">
                        {steps[activeStep]?.title}
                      </span>
                      <span className="status-badge status-enroute text-xs" style={{ padding: '2px 8px', fontSize: 10 }}>
                        LIVE
                      </span>
                    </div>
                    <div className="progress-bar mb-2">
                      <div className="progress-fill" style={{ width: `${(activeStep / 4) * 100}%` }} />
                    </div>
                    <p className="text-xs text-surface-400">ETA: 6 min · 2.4 km away</p>
                  </div>

                  {/* SOS button area */}
                  <div className="flex justify-center pb-5 pt-2">
                    <div className="w-16 h-16 rounded-full flex items-center justify-center"
                         style={{ background: 'linear-gradient(135deg, #e53935, #c62828)', boxShadow: '0 4px 20px rgba(229,57,53,0.5)' }}>
                      <span style={{ fontFamily: 'DM Serif Display, serif', color: 'white', fontSize: 16, fontWeight: 700, letterSpacing: 2 }}>SOS</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Roles section ────────────────────────────────────── */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-emergency-500 text-xs font-bold uppercase tracking-widest mb-3">Roles</p>
          <h2 className="font-display text-4xl text-white">Built for Everyone<br/>in the Chain</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { role: 'Patient / User', icon: '🏥', color: '#42a5f5', desc: 'Trigger SOS, track ambulance, receive care.' },
            { role: 'Driver',         icon: '🚑', color: '#00e676', desc: 'Receive dispatches, navigate, update status.' },
            { role: 'Hospital',       icon: '🏨', color: '#ffab40', desc: 'Manage resources, receive notifications, prepare beds.' },
            { role: 'Admin',          icon: '⚙️', color: '#ab47bc', desc: 'Monitor all operations, manage users, view analytics.' },
          ].map(({ role, icon, color, desc }) => (
            <div key={role} className="card card-hover p-5 text-center">
              <div className="text-3xl mb-3">{icon}</div>
              <h4 className="font-display text-lg text-white mb-2">{role}</h4>
              <p className="text-surface-400 text-xs leading-relaxed">{desc}</p>
              <div className="mt-4 h-px rounded-full" style={{ background: `linear-gradient(90deg, transparent, ${color}44, transparent)` }} />
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────────────────── */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto text-center p-10 rounded-3xl relative overflow-hidden"
             style={{ background: 'linear-gradient(135deg, rgba(229,57,53,0.15) 0%, rgba(25,118,210,0.08) 100%)', border: '1px solid rgba(229,57,53,0.2)' }}>
          <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full"
               style={{ background: 'radial-gradient(circle, rgba(229,57,53,0.12) 0%, transparent 70%)' }} />
          <h2 className="font-display text-4xl text-white mb-4 relative z-10">Ready for Any Emergency?</h2>
          <p className="text-surface-300 text-sm mb-8 relative z-10">
            Register now and ensure you're covered when every second counts.
          </p>
          <div className="flex flex-wrap gap-3 justify-center relative z-10">
            <Link to="/register"
              className="flex items-center gap-2 px-8 py-3.5 rounded-2xl text-white font-bold text-sm"
              style={{ background: 'linear-gradient(135deg, #e53935, #c62828)', boxShadow: '0 4px 20px rgba(229,57,53,0.4)' }}>
              Create Free Account <ArrowRight size={15} />
            </Link>
            <Link to="/login"
              className="px-8 py-3.5 rounded-2xl text-white font-semibold text-sm"
              style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.15)' }}>
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer className="border-t border-surface-600 px-6 py-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emergency-500 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="6" y="1" width="4" height="14" rx="2" fill="white"/>
                <rect x="1" y="6" width="14" height="4" rx="2" fill="white"/>
              </svg>
            </div>
            <span className="font-display text-white">CEHIBS</span>
          </div>
          <p className="text-surface-400 text-xs text-center">
            © 2024 CEHIBS — Centralized Emergency Healthcare Integrated Booking System.<br/>
            Built to save lives, powered by technology.
          </p>
          <div className="flex gap-4 text-surface-400 text-xs">
            <button className="hover:text-white transition-colors">Privacy</button>
            <button className="hover:text-white transition-colors">Terms</button>
            <button className="hover:text-white transition-colors">Support</button>
          </div>
        </div>
      </footer>

      <Chatbot />
    </div>
  );
};

export default LandingPage;
