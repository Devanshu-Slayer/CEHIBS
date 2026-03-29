import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  Menu, X, Bell, LogOut, User, Shield,
  Ambulance, Activity, ChevronDown
} from 'lucide-react';
import { useRef } from 'react';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled]   = useState(false);
  const [menuOpen, setMenuOpen]   = useState(false);
  const [dropdown, setDropdown]   = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setDropdown(false);
  };

  const getDashboardPath = () => {
    if (!user) return '/login';
    const map = { USER: '/dashboard', DRIVER: '/driver', HOSPITAL: '/hospital', ADMIN: '/admin' };
    return map[user.role] || '/dashboard';
  };

  const roleConfig = {
    USER:     { label: 'User',     color: '#42a5f5', icon: User },
    DRIVER:   { label: 'Driver',   color: '#00e676', icon: Ambulance },
    HOSPITAL: { label: 'Hospital', color: '#ffab40', icon: Activity },
    ADMIN:    { label: 'Admin',    color: '#ab47bc', icon: Shield },
  };
  const rc = user ? (roleConfig[user.role] || roleConfig.USER) : null;

  const notifications = [
    { id: 1, text: 'SOS #4821 completed', time: '2m ago', dot: '#66bb6a' },
    { id: 2, text: 'New driver registered', time: '15m ago', dot: '#42a5f5' },
    { id: 3, text: 'Hospital resources updated', time: '1h ago', dot: '#ffab40' },
  ];

  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!dropdownRef.current?.contains(e.target)) {
        setDropdown(false);
        setNotifOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-surface-800 border-b border-surface-600 shadow-lg'
          : 'bg-transparent'
      }`}
      style={scrolled ? { backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' } : {}}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-emergency-500 flex items-center justify-center shadow-emergency group-hover:shadow-emergency-lg transition-shadow duration-300">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <rect x="8" y="2"  width="4" height="16" rx="2" fill="white"/>
                <rect x="2" y="8"  width="16" height="4"  rx="2" fill="white"/>
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-display text-white text-lg leading-none tracking-wide">CEHIBS</span>
              <span className="text-surface-300 text-xs font-sans leading-none hidden sm:block">Emergency Response</span>
            </div>
          </Link>

          {/* Center nav links */}
          {!isAuthenticated && (
            <div className="hidden md:flex items-center gap-6">
              {['Features', 'How it Works', 'About'].map((item) => (
                <button key={item} className="text-surface-300 hover:text-white text-sm font-medium transition-colors duration-200">
                  {item}
                </button>
              ))}
            </div>
          )}

          {/* Right section */}
          <div ref={dropdownRef} className="flex items-center gap-3">

            {isAuthenticated ? (
              <>
                {/* Dashboard shortcut */}
                <Link to={getDashboardPath()}
                  className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-surface-300 hover:text-white hover:bg-surface-600 transition-all duration-200">
                  <Activity size={15} />
                  Dashboard
                </Link>

                {/* Notifications */}
                <div className="relative">
                  <button
                    onClick={() => { setNotifOpen(p => !p); setDropdown(false); }}
                    className="relative w-9 h-9 rounded-lg bg-surface-600 border border-surface-500 flex items-center justify-center text-surface-300 hover:text-white hover:border-surface-400 transition-all">
                    <Bell size={16} />
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emergency-500 border-2 border-surface-800 flex items-center justify-center text-xs text-white font-bold leading-none">3</span>
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 glass rounded-2xl overflow-hidden shadow-glass animate-scale-in">
                      <div className="px-4 py-3 border-b border-surface-600 flex items-center justify-between">
                        <span className="text-sm font-semibold text-white">Notifications</span>
                        <button onClick={() => setNotifOpen(false)} className="text-surface-400 hover:text-white"><X size={14} /></button>
                      </div>
                      {notifications.map((n) => (
                        <div key={n.id} className="px-4 py-3 hover:bg-surface-600 cursor-pointer flex items-start gap-3 border-b border-surface-600 last:border-0 transition-colors">
                          <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: n.dot }} />
                          <div>
                            <p className="text-sm text-white">{n.text}</p>
                            <p className="text-xs text-surface-400 mt-0.5">{n.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* User menu */}
                <div ref={dropdownRef} className="relative">
                  <button
                    onClick={() => { setDropdown(p => !p); setNotifOpen(false); }}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface-600 border border-surface-500 hover:border-surface-400 transition-all duration-200 group">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                         style={{ background: `${rc?.color}22`, border: `1px solid ${rc?.color}44`, color: rc?.color }}>
                      {user?.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div className="hidden md:flex flex-col items-start">
                      <span className="text-white text-xs font-semibold leading-none">{user?.name || 'User'}</span>
                      <span className="text-xs leading-none mt-0.5" style={{ color: rc?.color }}>{rc?.label}</span>
                    </div>
                    <ChevronDown size={14} className={`text-surface-400 transition-transform duration-200 ${dropdown ? 'rotate-180' : ''}`} />
                  </button>

                  {dropdown && (
                    <div className="absolute right-0 mt-2 w-56 glass rounded-2xl overflow-hidden shadow-glass animate-scale-in">
                      <div className="px-4 py-3 border-b border-surface-600">
                        <p className="text-sm font-semibold text-white">{user?.name}</p>
                        <p className="text-xs text-surface-400 truncate">{user?.email}</p>
                      </div>
                      <div className="py-1">
                        <Link to={getDashboardPath()} onClick={() => setDropdown(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-surface-300 hover:text-white hover:bg-surface-600 transition-colors cursor-pointer">
                          <Activity size={15} /> Dashboard
                        </Link>
                        <Link to="/profile" onClick={() => setDropdown(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-surface-300 hover:text-white hover:bg-surface-600 transition-colors cursor-pointer">
                          <User size={15} /> Profile
                        </Link>
                      </div>
                      <div className="border-t border-surface-600 py-1">
                        <button onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-emergency-500 hover:bg-emergency-500 hover:bg-opacity-10 transition-colors">
                          <LogOut size={15} /> Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>

              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login"
                  className="px-4 py-2 text-sm font-medium text-surface-300 hover:text-white transition-colors rounded-lg hover:bg-surface-600">
                  Sign In
                </Link>
                <Link to="/register"
                  className="px-4 py-2 text-sm font-bold text-white rounded-xl transition-all duration-200"
                  style={{
                    background: 'linear-gradient(135deg, #e53935, #c62828)',
                    boxShadow: '0 4px 14px rgba(229,57,53,0.4)'
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMenuOpen(p => !p)}
              className="md:hidden w-9 h-9 rounded-lg bg-surface-600 flex items-center justify-center text-surface-300 hover:text-white">
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-surface-600 bg-surface-800 px-4 py-4 animate-slide-up">
          {isAuthenticated ? (
            <div className="space-y-1">
              <Link to={getDashboardPath()} onClick={() => setMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-surface-300 hover:text-white hover:bg-surface-600">
                <Activity size={16} /> Dashboard
              </Link>
              <button onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-emergency-500 hover:bg-emergency-500 hover:bg-opacity-10">
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <Link to="/login" onClick={() => setMenuOpen(false)}
                className="px-4 py-3 text-center text-sm font-medium text-surface-300 hover:text-white rounded-xl bg-surface-600">
                Sign In
              </Link>
              <Link to="/register" onClick={() => setMenuOpen(false)}
                className="px-4 py-3 text-center text-sm font-bold text-white rounded-xl"
                style={{ background: 'linear-gradient(135deg, #e53935, #c62828)' }}>
                Get Started Free
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
