import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin, Activity, Navigation, CheckCircle, XCircle,
  Ambulance, Clock, AlertTriangle, Phone, LogOut,
  ToggleLeft, ToggleRight, ChevronRight
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Map from '../components/Map';
import Chatbot from '../components/Chatbot';
import { Spinner } from '../components/Loader';
import { driverAPI } from '../services/api';
import { connectWebSocket, subscribe, publish, WS_TOPICS, WS_PUBLISH } from '../services/websocket';
import toast from 'react-hot-toast';

/* ── Incoming SOS card ────────────────────────────────────────── */
const IncomingCard = ({ sos, onAccept, onReject, accepting }) => (
  <div className="card overflow-hidden animate-slide-up opacity-0" style={{ animationFillMode: 'forwards' }}>
    {/* Red alert strip */}
    <div className="h-1.5 w-full" style={{ background: 'linear-gradient(90deg, #e53935, #ff6b6b, #e53935)', backgroundSize: '200% 100%', animation: 'marquee 2s linear infinite' }} />

    <div className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emergency-500 animate-ping" />
          <span className="text-emergency-400 text-xs font-bold uppercase tracking-wider">Incoming SOS</span>
        </div>
        <span className="text-surface-400 text-xs font-mono">#{sos.id?.toString().slice(-4) || '4821'}</span>
      </div>

      <div className="flex flex-col gap-2.5 mb-5">
        {[
          { icon: '👤', label: 'Patient',   value: sos.patientName || 'Anonymous User' },
          { icon: '📍', label: 'Location',  value: sos.address || `${sos.lat?.toFixed(4)}, ${sos.lng?.toFixed(4)}` },
          { icon: '📏', label: 'Distance',  value: `${sos.distance || '2.4'} km away` },
          { icon: '⏱',  label: 'Est. Travel', value: `${sos.eta || '6'} min` },
        ].map(({ icon, label, value }) => (
          <div key={label} className="flex items-center gap-3">
            <span className="text-base">{icon}</span>
            <span className="text-surface-400 text-xs w-20">{label}:</span>
            <span className="text-white text-sm font-medium">{value}</span>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button onClick={() => onReject(sos.id)}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all duration-200"
          style={{ background: 'rgba(229,57,53,0.1)', border: '1px solid rgba(229,57,53,0.25)', color: '#e53935' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(229,57,53,0.2)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(229,57,53,0.1)'}>
          <XCircle size={16} /> Reject
        </button>
        <button onClick={() => onAccept(sos.id)} disabled={accepting}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all duration-200"
          style={{
            background: 'linear-gradient(135deg, #00c853, #00e676)',
            color: '#003300',
            boxShadow: '0 4px 16px rgba(0,230,118,0.3)',
          }}>
          {accepting ? <Spinner size={16} color="#003300" /> : <><CheckCircle size={16} /> Accept</>}
        </button>
      </div>
    </div>
  </div>
);

/* ── Stat box ─────────────────────────────────────────────────── */
const StatBox = ({ label, value, color, icon }) => (
  <div className="stat-card stat-card-red flex flex-col gap-1">
    <span className="text-2xl">{icon}</span>
    <p className="font-display text-2xl text-white">{value}</p>
    <p className="text-surface-400 text-xs">{label}</p>
  </div>
);

/* ── Main ─────────────────────────────────────────────────────── */
const DriverDashboard = () => {
  const { user, logout } = useAuth();

  const [online, setOnline]             = useState(true);
  const [pendingSOS, setPendingSOS]     = useState([]);
  const [activeSOS, setActiveSOS]       = useState(null);
  const [driverLoc, setDriverLoc]       = useState({ lat: 19.086, lng: 72.880 });
  const [patientLoc, setPatientLoc]     = useState(null);
  const [hospitalLoc, setHospitalLoc]   = useState(null);
  const [accepting, setAccepting]       = useState(false);
  const [tripPhase, setTripPhase]       = useState(null); // null | 'to_patient' | 'to_hospital'
  const [stats, setStats]               = useState({ todayTrips: 3, totalKm: 22.4, earnings: 1840, rating: 4.8 });
  const [activeNav, setActiveNav]       = useState('dashboard');
  const wsRef = useRef(false);
  const watchRef = useRef(null);

  /* GPS watch */
  useEffect(() => {
    watchRef.current = navigator.geolocation?.watchPosition(
      (pos) => setDriverLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      null,
      { enableHighAccuracy: true, timeout: 10000 }
    );
    return () => { if (watchRef.current) navigator.geolocation.clearWatch(watchRef.current); };
  }, []);

  /* WebSocket */
  useEffect(() => {
    if (!user || wsRef.current) return;
    connectWebSocket(() => {
      wsRef.current = true;
      if (user?.id) {
        subscribe(WS_TOPICS.DRIVER_SOS(user.id), (msg) => {
          if (msg.type === 'NEW_SOS') {
            setPendingSOS(prev => {
              if (prev.find(s => s.id === msg.sos.id)) return prev;
              return [msg.sos, ...prev];
            });
            toast('🚨 New SOS incoming!', { icon: '🚑' });
          }
          if (msg.type === 'SOS_CANCELLED') {
            setPendingSOS(prev => prev.filter(s => s.id !== msg.sosId));
            toast('SOS was cancelled by patient.', { icon: 'ℹ️' });
          }
        });
      }
    });

    /* Simulate incoming SOS for demo */
    setTimeout(() => {
      if (online) {
        setPendingSOS([{
          id: Date.now(),
          patientName: 'Priya Sharma',
          lat: 19.078, lng: 72.874,
          address: '14-B Juhu Tara Road, Mumbai',
          distance: '2.4',
          eta: '6',
        }]);
        toast('🚨 New SOS incoming!', { icon: '🚑' });
      }
    }, 3000);
  }, [user, online]);

  /* Broadcast driver location when on trip */
  useEffect(() => {
    if (!activeSOS) return;
    const interval = setInterval(() => {
      publish(WS_PUBLISH.UPDATE_LOCATION, {
        driverId: user?.id,
        sosId: activeSOS.id,
        lat: driverLoc.lat,
        lng: driverLoc.lng,
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [activeSOS, driverLoc, user]);

  const handleAccept = useCallback(async (sosId) => {
    setAccepting(true);
    try {
      await driverAPI.acceptSOS(sosId);
      const sos = pendingSOS.find(s => s.id === sosId);
      setActiveSOS(sos);
      setPatientLoc({ lat: sos.lat, lng: sos.lng });
      setTripPhase('to_patient');
      setPendingSOS(prev => prev.filter(s => s.id !== sosId));
      toast.success('✅ SOS Accepted! Navigate to patient.');
    } catch (err) {
      /* Demo: just accept locally */
      const sos = pendingSOS.find(s => s.id === sosId);
      if (sos) {
        setActiveSOS(sos);
        setPatientLoc({ lat: sos.lat, lng: sos.lng });
        setTripPhase('to_patient');
        setPendingSOS(prev => prev.filter(s => s.id !== sosId));
        toast.success('✅ SOS Accepted!');
      }
    } finally {
      setAccepting(false);
    }
  }, [pendingSOS]);

  const handleReject = useCallback(async (sosId) => {
    try { await driverAPI.rejectSOS(sosId); } catch {}
    setPendingSOS(prev => prev.filter(s => s.id !== sosId));
    toast('Rejected. The SOS will be reassigned.', { icon: 'ℹ️' });
  }, []);

  const markArrivedPatient = async () => {
    try { if (activeSOS) await driverAPI.arrivedPatient(activeSOS.id); } catch {}
    setTripPhase('to_hospital');
    setHospitalLoc({ lat: 19.063, lng: 72.889, name: 'Apollo Emergency Center' });
    toast.success('📍 Arrived at patient. Now heading to hospital.');
  };

  const markArrivedHospital = async () => {
    try { if (activeSOS) await driverAPI.arrivedHospital(activeSOS.id); } catch {}
    setStats(prev => ({
      ...prev,
      todayTrips: prev.todayTrips + 1,
      totalKm: +(prev.totalKm + 4.2).toFixed(1),
      earnings: prev.earnings + 656,
    }));
    setActiveSOS(null);
    setPatientLoc(null);
    setHospitalLoc(null);
    setTripPhase(null);
    toast.success('🎉 Trip completed! Great work.');
  };

  const toggleOnline = async () => {
    const next = !online;
    setOnline(next);
    try { await driverAPI.updateStatus(next ? 'AVAILABLE' : 'OFFLINE'); } catch {}
    toast(next ? '✅ You are now online' : '⏸ You are now offline', { icon: next ? '🟢' : '🔴' });
  };

  const NAV_ITEMS = [
    { icon: Activity,   label: 'Dashboard', key: 'dashboard' },
    { icon: MapPin,     label: 'Navigation', key: 'navigation' },
    { icon: Ambulance,  label: 'My Trips',   key: 'trips' },
  ];

  return (
    <div className="dashboard-layout">

      {/* ── Sidebar ─────────────────────────────────────── */}
      <aside className="sidebar">
        <div className="px-5 mb-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emergency-500 flex items-center justify-center"
                 style={{ boxShadow: '0 0 16px rgba(229,57,53,0.4)' }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="6" y="1" width="4" height="14" rx="2" fill="white"/>
                <rect x="1" y="6" width="14" height="4" rx="2" fill="white"/>
              </svg>
            </div>
            <span className="font-display text-white text-lg">CEHIBS</span>
          </Link>
        </div>

        {/* Driver badge */}
        <div className="mx-3 mb-5 p-3 rounded-xl glass flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
               style={{ background: 'rgba(0,230,118,0.15)', border: '1px solid rgba(0,230,118,0.3)', color: '#00e676' }}>
            {user?.name?.[0]?.toUpperCase() || 'D'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-white text-sm font-semibold truncate">{user?.name || 'Driver'}</p>
            <p className="text-xs" style={{ color: '#00e676' }}>Ambulance Driver</p>
          </div>
          {/* Online toggle */}
          <button onClick={toggleOnline} className="flex-shrink-0">
            {online
              ? <ToggleRight size={22} style={{ color: '#00e676' }} />
              : <ToggleLeft  size={22} className="text-surface-500" />}
          </button>
        </div>

        <nav className="flex-1">
          {NAV_ITEMS.map(({ icon: Icon, label, key }) => (
            <button key={key} onClick={() => setActiveNav(key)}
              className={`sidebar-link w-full text-left ${activeNav === key ? 'active' : ''}`}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </nav>

        <div className="px-3 mt-auto">
          <div className="divider mb-4" />
          <button onClick={logout} className="sidebar-link w-full text-left text-emergency-500">
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main ────────────────────────────────────────── */}
      <main className="main-content">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-2xl text-white">Driver Dashboard</h1>
            <div className="flex items-center gap-2 mt-1">
              <div className={`w-2 h-2 rounded-full ${online ? 'bg-green-400 animate-pulse' : 'bg-surface-500'}`} />
              <span className="text-sm" style={{ color: online ? '#00e676' : '#8892a4' }}>
                {online ? 'Online — Accepting Dispatches' : 'Offline'}
              </span>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl glass text-sm">
            <Ambulance size={15} className="text-surface-400" />
            <span className="text-surface-300 font-mono">MH-01 AM 4821</span>
          </div>
        </div>

        {activeNav === 'dashboard' && (
          <div className="flex flex-col gap-6">

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatBox icon="🚑" label="Today's Trips"   value={stats.todayTrips} />
              <StatBox icon="📏" label="KM Driven Today" value={`${stats.totalKm}`} />
              <StatBox icon="💰" label="Today's Earnings" value={`₹${stats.earnings}`} />
              <StatBox icon="⭐" label="Rating"           value={stats.rating} />
            </div>

            <div className="grid lg:grid-cols-5 gap-5">

              {/* Left: Pending SOS + Active trip */}
              <div className="lg:col-span-2 flex flex-col gap-4">

                {/* Pending */}
                {pendingSOS.length > 0 && online && !activeSOS && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <AlertTriangle size={15} className="text-emergency-400" />
                      <h3 className="text-sm font-semibold text-white">Incoming ({pendingSOS.length})</h3>
                      <div className="w-2 h-2 rounded-full bg-emergency-500 animate-ping" />
                    </div>
                    {pendingSOS.map(sos => (
                      <IncomingCard key={sos.id} sos={sos} onAccept={handleAccept} onReject={handleReject} accepting={accepting} />
                    ))}
                  </div>
                )}

                {/* Active trip */}
                {activeSOS && (
                  <div className="card p-5 animate-slide-up opacity-0" style={{ animationFillMode:'forwards' }}>
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                      <span className="text-green-400 text-xs font-bold uppercase tracking-wider">Active Trip</span>
                    </div>

                    <div className="flex flex-col gap-2 mb-5 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-surface-400 w-20 text-xs">Patient</span>
                        <span className="text-white font-medium">{activeSOS.patientName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-surface-400 w-20 text-xs">Phase</span>
                        <span className="font-semibold" style={{ color: tripPhase === 'to_patient' ? '#42a5f5' : '#ffab40' }}>
                          {tripPhase === 'to_patient' ? '→ Patient' : '→ Hospital'}
                        </span>
                      </div>
                      {tripPhase === 'to_hospital' && hospitalLoc && (
                        <div className="flex items-center gap-2">
                          <span className="text-surface-400 w-20 text-xs">Hospital</span>
                          <span className="text-white font-medium text-xs">{hospitalLoc.name}</span>
                        </div>
                      )}
                    </div>

                    {/* Progress */}
                    <div className="progress-bar mb-4">
                      <div className={`progress-fill ${tripPhase === 'to_hospital' ? 'progress-fill-blue' : ''}`}
                           style={{ width: tripPhase === 'to_patient' ? '45%' : '80%' }} />
                    </div>

                    {tripPhase === 'to_patient' ? (
                      <button onClick={markArrivedPatient}
                        className="w-full py-3 rounded-xl text-sm font-bold transition-all duration-200 flex items-center justify-center gap-2"
                        style={{ background: 'rgba(66,165,245,0.15)', border: '1px solid rgba(66,165,245,0.3)', color: '#42a5f5' }}>
                        <MapPin size={15} /> Mark Arrived at Patient
                      </button>
                    ) : (
                      <button onClick={markArrivedHospital}
                        className="w-full py-3 rounded-xl text-sm font-bold transition-all duration-200 flex items-center justify-center gap-2"
                        style={{ background: 'rgba(0,230,118,0.15)', border: '1px solid rgba(0,230,118,0.3)', color: '#00e676' }}>
                        <CheckCircle size={15} /> Arrived at Hospital
                      </button>
                    )}
                  </div>
                )}

                {/* Idle state */}
                {!activeSOS && pendingSOS.length === 0 && (
                  <div className="card p-8 text-center">
                    <Ambulance size={36} className="text-surface-500 mx-auto mb-3" />
                    <p className="text-surface-300 text-sm font-medium">
                      {online ? 'Waiting for dispatch…' : 'You are offline'}
                    </p>
                    <p className="text-surface-500 text-xs mt-1">
                      {online ? 'SOS alerts will appear here' : 'Toggle online to receive SOS'}
                    </p>
                  </div>
                )}
              </div>

              {/* Right: Map */}
              <div className="lg:col-span-3 card overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 border-b border-surface-600">
                  <h3 className="font-semibold text-white text-sm">Navigation Map</h3>
                  {activeSOS && (
                    <div className="flex items-center gap-1.5">
                      <Navigation size={13} className="text-green-400" />
                      <span className="text-green-400 text-xs">Navigating</span>
                    </div>
                  )}
                </div>
                <Map
                  center={[driverLoc.lat, driverLoc.lng]}
                  userLocation={patientLoc}
                  ambulanceLocation={driverLoc}
                  hospitalLocation={hospitalLoc}
                  height="420px"
                  route={patientLoc ? [[driverLoc.lat, driverLoc.lng], [patientLoc.lat, patientLoc.lng]] : undefined}
                />
              </div>
            </div>
          </div>
        )}

        {activeNav === 'trips' && (
          <div>
            <h2 className="font-display text-2xl text-white mb-6">My Trip History</h2>
            <div className="flex flex-col gap-3">
              {[
                { id:'4821', patient:'Priya Sharma', hospital:'Apollo Emergency', km:4.2, earn:656, time:'2h ago', status:'completed' },
                { id:'4820', patient:'Arun Mehta',   hospital:'Fortis Lifeline',  km:2.8, earn:480, time:'5h ago', status:'completed' },
                { id:'4819', patient:'Sunita Das',   hospital:'Kokilaben Trauma',  km:6.1, earn:840, time:'1d ago', status:'completed' },
              ].map(t => (
                <div key={t.id} className="card card-hover p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-green-500 bg-opacity-15 flex items-center justify-center">
                    <Ambulance size={18} className="text-green-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold text-sm">#{t.id} — {t.patient}</p>
                    <p className="text-surface-400 text-xs">{t.hospital} · {t.time}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold text-sm">₹{t.earn}</p>
                    <p className="text-surface-400 text-xs">{t.km} km</p>
                  </div>
                  <ChevronRight size={15} className="text-surface-500" />
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
      <Chatbot />
    </div>
  );
};

export default DriverDashboard;
