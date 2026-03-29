import React, { useState, useRef, useCallback } from 'react';
import { Phone, AlertTriangle } from 'lucide-react';

const SOSButton = ({ onTrigger, disabled = false, status = 'IDLE' }) => {
  const [pressing, setPressing]   = useState(false);
  const [progress, setProgress]   = useState(0);
  const [ripples, setRipples]     = useState([]);
  const intervalRef = useRef(null);
  const startTimeRef = useRef(null);
  const HOLD_DURATION = 1500; // 1.5s hold to trigger

  const addRipple = useCallback((e) => {
    const btn = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - btn.left;
    const y = e.clientY - btn.top;
    const id = Date.now();
    setRipples(prev => [...prev, { id, x, y }]);
    setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 600);
  }, []);

  const startPress = useCallback((e) => {
    if (disabled || status !== 'IDLE') return;
    addRipple(e);
    setPressing(true);
    startTimeRef.current = Date.now();

    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const pct = Math.min((elapsed / HOLD_DURATION) * 100, 100);
      setProgress(pct);
      if (pct >= 100) {
        clearInterval(intervalRef.current);
        setPressing(false);
        setProgress(0);
        onTrigger?.();
      }
    }, 30);
  }, [disabled, status, onTrigger, addRipple]);

  const endPress = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setPressing(false);
    setProgress(0);
  }, []);

  const isActive = status !== 'IDLE';

  /* Circumference for SVG progress ring */
  const R = 92;
  const circumference = 2 * Math.PI * R;
  const strokeDash = circumference - (progress / 100) * circumference;
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="relative flex items-center justify-center" style={{ width: 220, height: 220 }}>

      {/* Outer rings (idle pulse) */}
      {!isActive && !pressing && (
        <>
          <div className="absolute rounded-full border border-emergency-500 opacity-20 animate-ping"
               style={{ width: 220, height: 220 }} />
          <div className="absolute rounded-full border border-emergency-500 opacity-10"
               style={{ width: 240, height: 240, animationDelay: '0.5s' }} />
        </>
      )}

      {/* SVG progress ring */}
      {pressing && (
        <svg className="absolute" width="220" height="220" style={{ zIndex: 2, transform: 'rotate(-90deg)' }}>
          <circle cx="110" cy="110" r={R}
            fill="none"
            stroke="rgba(229,57,53,0.2)"
            strokeWidth="4"
          />
          <circle cx="110" cy="110" r={R}
            fill="none"
            stroke="#e53935"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDash}
            style={{ transition: 'stroke-dashoffset 0.03s linear' }}
          />
        </svg>
      )}

      {/* Main button */}
      <button
        className={`relative flex flex-col items-center justify-center rounded-full select-none transition-transform duration-150
          ${pressing ? 'scale-95' : isActive ? 'scale-100' : 'hover:scale-105 active:scale-95'}`}
        style={{
          width: 180, height: 180,
          background: isActive
            ? 'linear-gradient(135deg, #c62828 0%, #b71c1c 100%)'
            : pressing
              ? 'linear-gradient(135deg, #ef5350 0%, #e53935 50%, #c62828 100%)'
              : 'linear-gradient(135deg, #ef5350 0%, #e53935 40%, #c62828 100%)',
          boxShadow: pressing
            ? '0 0 60px rgba(229,57,53,0.8), 0 0 120px rgba(229,57,53,0.4)'
            : '0 0 40px rgba(229,57,53,0.5), 0 0 80px rgba(229,57,53,0.2)',
          border: 'none',
          cursor: disabled || isActive ? 'default' : 'pointer',
          zIndex: 3,
          overflow: 'hidden',
        }}
        onMouseDown={startPress}
        onMouseUp={endPress}
        onMouseLeave={endPress}
        onTouchStart={startPress}
        onTouchEnd={endPress}
        disabled={disabled}
      >
        {/* Ripples */}
        {ripples.map((r) => (
          <span key={r.id}
            className="sos-ripple"
            style={{ left: r.x, top: r.y, width: 20, height: 20, marginLeft: -10, marginTop: -10 }}
          />
        ))}

        {/* Inner highlight */}
        <div className="absolute top-3 left-6 right-6 h-px rounded-full opacity-40"
             style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent)' }} />

        {/* Icon */}
        {isActive ? (
          <Phone size={36} className="text-white mb-1 animate-pulse" />
        ) : (
          <AlertTriangle size={32} className="text-white mb-1" strokeWidth={2.5} />
        )}

        {/* Label */}
        <span style={{
          fontFamily: "'DM Serif Display', serif",
          fontSize: 38,
          fontWeight: 700,
          color: 'white',
          letterSpacing: 4,
          lineHeight: 1,
          textShadow: '0 2px 8px rgba(0,0,0,0.3)',
        }}>
          SOS
        </span>

        {/* Sub-label */}
        <span style={{
          fontSize: 10,
          color: 'rgba(255,255,255,0.75)',
          letterSpacing: 2,
          textTransform: 'uppercase',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontWeight: 600,
          marginTop: 4,
        }}>
          {pressing ? `${Math.round(progress)}%` : isActive ? 'ACTIVE' : 'HOLD TO CALL'}
        </span>
      </button>

      {/* Status ring when active */}
      {isActive && (
        <div className="absolute rounded-full border-2 border-emergency-500 animate-ping opacity-30"
             style={{ width: 200, height: 200 }} />
      )}
    </div>
  );
};

export default SOSButton;
