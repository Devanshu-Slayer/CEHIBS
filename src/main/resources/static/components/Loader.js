import React from 'react';

/* ── Full-screen splash loader ─────────────────────────────────── */
export const PageLoader = () => (
  <div className="fixed inset-0 bg-surface-900 flex flex-col items-center justify-center z-50">
    {/* Animated cross */}
    <div className="relative w-20 h-20 mb-8">
      <div className="absolute inset-0 rounded-full bg-emergency-500 opacity-10 animate-ping" />
      <div className="absolute inset-0 rounded-full border-2 border-emergency-500 opacity-30" />
      <div className="w-20 h-20 rounded-full bg-emergency-500 bg-opacity-10 border border-emergency-500 border-opacity-40 flex items-center justify-center">
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
          <rect x="14" y="4"  width="8" height="28" rx="4" fill="#e53935"/>
          <rect x="4"  y="14" width="28" height="8" rx="4" fill="#e53935"/>
        </svg>
      </div>
    </div>

    {/* Spinning ring */}
    <div className="relative w-12 h-12 mb-6">
      <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-emergency-500 animate-spin" />
      <div className="absolute inset-1 rounded-full border-2 border-transparent border-t-accent-500 animate-spin"
           style={{ animationDirection: 'reverse', animationDuration: '0.6s' }} />
    </div>

    <p className="font-display text-xl text-white mb-1">CEHIBS</p>
    <p className="text-sm text-surface-300 font-sans">Initializing Emergency Systems…</p>
  </div>
);

/* ── Inline spinner ─────────────────────────────────────────────── */
export const Spinner = ({ size = 24, color = '#e53935', className = '' }) => (
  <div
    className={`rounded-full border-2 border-transparent animate-spin ${className}`}
    style={{
      width: size,
      height: size,
      borderTopColor: color,
      borderRightColor: `${color}33`,
    }}
  />
);

/* ── Skeleton card ─────────────────────────────────────────────── */
export const SkeletonCard = ({ lines = 3 }) => (
  <div className="card p-5 animate-pulse">
    <div className="h-4 bg-surface-400 rounded-full w-2/3 mb-4" />
    {Array.from({ length: lines }).map((_, i) => (
      <div key={i} className="h-3 bg-surface-400 rounded-full mb-2"
           style={{ width: `${100 - i * 12}%`, opacity: 1 - i * 0.15 }} />
    ))}
  </div>
);

/* ── Dots loader ────────────────────────────────────────────────── */
export const DotsLoader = ({ color = '#e53935' }) => (
  <div className="flex items-center gap-1.5">
    {[0, 1, 2].map((i) => (
      <div key={i}
        className="w-2 h-2 rounded-full animate-bounce"
        style={{ background: color, animationDelay: `${i * 0.15}s` }}
      />
    ))}
  </div>
);

export default PageLoader;
