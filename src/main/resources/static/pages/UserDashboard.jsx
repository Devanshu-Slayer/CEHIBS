import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin, Clock, Ambulance, Activity, AlertTriangle,
  CheckCircle, Phone, ReceiptText, X, ChevronRight,
  Navigation, Heart, Shield, LogOut
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import SOSButton from '../components/SOSButton';
import Map from '../components/Map';
import Chatbot from '../components/Chatbot';
import ReceiptModal from '../components/ReceiptModal';
import { Spinner, SkeletonCard } from '../components/Loader';
import { sosAPI } from '../services/api';
import { connectWebSocket, subscribe, WS_TOPICS } from '../services/websocket';
import { SOS_STATUS, SOS_STATUS_LABELS, STATUS_COLORS, MOCK_HOSPITALS } from '../utils/constants';
import toast from 'react-hot-toast';

/* ── Sidebar nav ──────────────────────────────────────────────── */
const NAV = [
  { icon: Activity,   label: 'Dashboard',  key: 'dashboard' },
  { icon: MapPin,     label: 'Track',      key: 'track' },
  { icon: ReceiptText,label: 'Receipts',   key: 'receipts' },
  { icon: Heart,      label: 'History',    key: 'history' },
  { icon: Shield,     label: 'Profile',    key: 'profile' },
];

/* ── Timeline step ────────────────────────────────────────────── */
const TimelineStep = ({ icon: Icon, label, done, active, time }) => (
  <div className={`flex items-center gap-3 py-3 ${active ? 'opacity-100' : done ? 'opacity-70' : 'opacity-30'}`}>
    <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-500 ${
      active ? 'bg-emergency-500 shadow-emergency' : done ? 'bg-green-500' : 'bg-surface-500'
    }`}>
      <Icon size={15} className="text-white" />
    </div>
    <div className="flex-1">
      <p className={`text-sm font-semibold ${active ? 'text-white' : done ? 'text-green-400' : 'text-surface-400'}`}>{label}</p>
      {time && <p className="text-xs text-surface-500">{time}</p>}
    </div>
    {done && !active && <CheckCircle size={14} className="text-green-400" />}
    {active && <div className="w-2 h-2 rounded-full bg-emergency-500 animate-pulse" />}
  </div>
);

/* ── Hospital card ────────────────────────────────────────────── */
const HospitalCard = ({ h, selected }) => (
  <div className={`flex items-start gap-3 p-4 rounded-xl transition-all duration-200 ${
    selected ? 'glass-red' : 'hover:bg-surface-600'
  }`} style={{ background: selected ? undefined : 'rgba(255,255,255,0.03)', border: `1px solid ${selected ? 'rgba(229,57,53,0.3)' : 'rgba(255,255,255,0.06)'}` }}>
    <div className="w-10 h-10 rounded-xl bg-green-500 bg-opacity-15 border border-green-500 border-opacity-25 flex items-center justify-center flex-shrink-0">
      <span className="text-lg">🏥</span>
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-semibold text-white truncate">{h.name}</p>
      <p className="text-xs text-surface-400 mt-0.5">{h.distance} km away</p>
      <div className="flex gap-3 mt-2">
        <span className="text-xs" style={{ color: h.beds > 5 ? '#00e676' : '#ffab40' }}>🛏 {h.beds} beds</span>
        <span className="text-xs" style={{ color: h.icu > 2 ? '#00e676' : '#e53935' }}>🏥 ICU: {h.icu}</span>
        <span className="text-xs" style={{ color: h.oxygen > 70 ? '#00e676' : '#ffab40' }}>💨 O₂: {h.oxygen}%</span>
      </div>
    </div>
    {selected && <div className="status-badge status-assigned" style={{ fontSize: 10, padding: '2px 6px' }}>SELECTED</div>}
  </div>
);

/* ── Main ─────────────────────────────────────────────────────── */
const UserDashboard = () => {
  const { user, logout } = useAuth();

  const [sosStatus, setSosStatus]           = useState(SOS_STATUS.IDLE);
  const [activeSOSId, setActiveSOSId]       = useState(null);
  const [userLocation, setUserLocation]     = useState({ lat: 19.076, lng: 72.877 });
  const [ambulanceLoc, setAmbulanceLoc]     = useState(null);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [showReceipt, setShowReceipt]       = useState(false);
  const [receipt, setReceipt]               = useState(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [activeNav, setActiveNav]           = useState('dashboard');
  const [sidebarOpen, setSidebarOpen]       = useState(false);
  const [eta, setEta]                       = useState(null);
  const [sosTime, setSosTime]               = useState(null);
  const wsConnectedRef = useRef(false);

  /* Get real GPS */
  useEffect(() => {
    setLoadingLocation(true);
    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLoadingLocation(false);
      },
      () => setLoadingLocation(false),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  /* Connect WebSocket */
  useEffect(() => {
    if (!user || wsConnectedRef.current) return;
    connectWebSocket(
      () => {
        wsConnectedRef.current = true;
        if (user?.id) {
          subscribe(WS_TOPICS.SOS_UPDATES(user.id), (msg) => {
            if (msg.status) setSosStatus(msg.status);
            if (msg.driverLat) setAmbulanceLoc({ lat: msg.driverLat, lng: msg.driverLng });
            if (msg.hospital)  setSelectedHospital(msg.hospital);
            if (msg.eta)       setEta(msg.eta);
            if (msg.status === SOS_STATUS.COMPLETED) {
              setReceipt(msg.receipt);
            }
          });
        }
      },
      (err) => console.error('WS error', err)
    );
  }, [user]);

  const triggerSOS = useCallback(async () => {
    try {
      toast.loading('Finding nearest ambulance…', { id: 'sos' });
      setSosStatus(SOS_STATUS.SEARCHING);
      setSosTime(new Date());
      setEta(null);
      setAmbulanceLoc(null);
      setSelectedHospital(null);

      const { data } = await sosAPI.trigger({
        lat: userLocation.lat,
        lng: userLocation.lng,
        userId: user?.id,
      });

      setActiveSOSId(data.sosId);
      setSosStatus(SOS_STATUS.ASSIGNED);
      setEta(data.eta || '8 min');
      toast.success('🚑 Ambulance dispatched!', { id: 'sos' });

      /* Simulate movement for demo */
      let step = 0;
      const interval = setInterval(() => {
        step++;
        setAmbulanceLoc({
          lat: userLocation.lat + (Math.random() - 0.5) * 0.01 * (1 - step / 10),
          lng: userLocation.lng + (Math.random() - 0.5) * 0.01 * (1 - step / 10),
        });
        if (step === 3) { setSosStatus(SOS_STATUS.ENROUTE); toast.success('🚑 Ambulance is en route!'); }
        if (step === 7) { setSosStatus(SOS_STATUS.ARRIVED); toast.success('✅ Ambulance has arrived!'); }
        if (step === 10) {
          clearInterval(interval);
          setSosStatus(SOS_STATUS.COMPLETED);
          setSelectedHospital(MOCK_HOSPITALS[0]);
          setReceipt({
            receiptId: `CEHIBS-${Date.now().toString().slice(-6)}`,
            patientName: user?.name,
            date: new Date(),
            pickupAddress: 'Your Location',
            dropAddress: MOCK_HOSPITALS[0].name,
            distance: (1 + Math.random() * 5).toFixed(1),
            duration: '18 mins',
            driverName: 'Rahul Sharma',
            ambulanceNo: 'MH-01 AM 4821',
            hospitalName: MOCK_HOSPITALS[0].name,
            lineItems: [
              { label: 'Base Fare',              amount: 250 },
              { label: 'Distance Charge',        amount: 75.6 },
              { label: 'Emergency Response Fee', amount: 150 },
              { label: 'Medical Equipment Use',  amount: 100 },
              { label: 'Hospital Coordination',  amount: 50 },
            ],
            gst: 31.28,
            totalAmount: 656.88,
            paymentMethod: 'Billed to Account',
          });
          toast.success('🎉 Trip completed! Receipt ready.');
        }
      }, 3000);

    } catch (err) {
      setSosStatus(SOS_STATUS.IDLE);
      toast.error(err.response?.data?.message || 'Failed to trigger SOS. Retrying…', { id: 'sos' });
      /* Demo fallback */
      setSosStatus(SOS_STATUS.SEARCHING);
    }
  }, [userLocation, user]);

  const cancelSOS = async () => {
    if (activeSOSId) {
      try { await sosAPI.cancel(activeSOSId); } catch {}
    }
    setSosStatus(SOS_STATUS.IDLE);
    setAmbulanceLoc(null);
    setActiveSOSId(null);
    setEta(null);
    toast('SOS cancelled.', { icon: 'ℹ️' });
  };

  const statusColor = STATUS_COLORS[sosStatus] || '#8892a4';
  const isActive    = sosStatus !== SOS_STATUS.IDLE && sosStatus !== SOS_STATUS.COMPLETED;

  const timelineSteps = [
    { icon: AlertTriangle, label: 'SOS Triggered',     key: 'SEARCHING' },
    { icon: Ambulance,     label: 'Driver Assigned',   key: 'ASSIGNED' },
    { icon: Navigation,    label: 'En Route to You',   key: 'ENROUTE' },
    { icon: MapPin,        label: 'Ambulance Arrived', key: 'ARRIVED' },
    { icon: Activity,      label: 'Going to Hospital', key: 'TO_HOSPITAL' },
    { icon: CheckCircle,   label: 'Completed',         key: 'COMPLETED' },
  ];
  const statusOrder = ['SEARCHING','ASSIGNED','ENROUTE','ARRIVED','TO_HOSPITAL','COMPLETED'];
  const currentIdx  = statusOrder.indexOf(sosStatus);

  return (
    <div className="dashboard-layout">

      {/* ── Sidebar ─────────────────────────────────────── */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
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

        {/* User badge */}
        <div className="mx-3 mb-5 p-3 rounded-xl glass flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-accent-500 bg-opacity-20 border border-accent-500 border-opacity-30 flex items-center justify-center text-accent-400 font-bold text-sm flex-shrink-0">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-semibold truncate">{user?.name}</p>
            <p className="text-accent-400 text-xs">Patient</p>
          </div>
          {sosStatus !== SOS_STATUS.IDLE && (
            <div className="w-2 h-2 rounded-full bg-emergency-500 animate-pulse flex-shrink-0" />
          )}
        </div>

        <nav className="flex-1">
          {NAV.map(({ icon: Icon, label, key }) => (
            <button key={key} onClick={() => setActiveNav(key)}
              className={`sidebar-link w-full text-left ${activeNav === key ? 'active' : ''}`}>
              <Icon size={16} className="flex-shrink-0" /> {label}
            </button>
          ))}
        </nav>

        <div className="px-3 mt-auto">
          <div className="divider mb-4" />
          <button onClick={() => { logout(); }} className="sidebar-link w-full text-left text-emergency-500 hover:bg-emergency-500 hover:bg-opacity-10">
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main ────────────────────────────────────────── */}
      <main className="main-content">
        {/* Topbar */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-2xl text-white">
              {activeNav === 'dashboard' ? `Good ${new Date().getHours() < 12 ? 'morning' : 'evening'}, ${user?.name?.split(' ')[0] || 'there'}` : NAV.find(n => n.key === activeNav)?.label}
            </h1>
            <p className="text-surface-400 text-sm mt-1">
              {new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long', year:'numeric' })}
            </p>
          </div>
          <button className="lg:hidden w-9 h-9 rounded-lg bg-surface-600 flex items-center justify-center text-surface-300"
                  onClick={() => setSidebarOpen(p => !p)}>
            <Activity size={16} />
          </button>
        </div>

        {/* ── Dashboard content ──────────────────────── */}
        {activeNav === 'dashboard' && (
          <div className="flex flex-col gap-6">

            {/* Status banner (when active) */}
            {isActive && (
              <div className="p-4 rounded-2xl flex items-center justify-between animate-slide-up opacity-0"
                   style={{ animationFillMode:'forwards', background:`${statusColor}12`, border:`1px solid ${statusColor}30` }}>
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full animate-pulse" style={{ background: statusColor }} />
                  <div>
                    <p className="text-white font-semibold text-sm">{SOS_STATUS_LABELS[sosStatus]}</p>
                    {eta && <p className="text-surface-400 text-xs mt-0.5">ETA: {eta}</p>}
                  </div>
                </div>
                <button onClick={cancelSOS} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-surface-400 hover:text-white hover:bg-surface-600 transition-all">
                  <X size={13} /> Cancel
                </button>
              </div>
            )}

            {/* Top row: SOS + Status */}
            <div className="grid lg:grid-cols-5 gap-5">

              {/* SOS Panel */}
              <div className="lg:col-span-2 card p-6 flex flex-col items-center gap-5">
                <div className="text-center">
                  <h2 className="font-display text-xl text-white mb-1">Emergency SOS</h2>
                  <p className="text-surface-400 text-xs">Hold 1.5 seconds to dispatch an ambulance</p>
                </div>

                <SOSButton
                  onTrigger={triggerSOS}
                  disabled={loadingLocation}
                  status={sosStatus}
                />

                {loadingLocation && (
                  <div className="flex items-center gap-2 text-surface-400 text-xs">
                    <Spinner size={14} /> Getting your location…
                  </div>
                )}

                {sosStatus === SOS_STATUS.IDLE && (
                  <p className="text-surface-500 text-xs text-center">
                    📍 {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                  </p>
                )}

                {sosStatus === SOS_STATUS.COMPLETED && (
                  <button onClick={() => setShowReceipt(true)}
                    className="flex items-center gap-2 w-full justify-center py-3 rounded-xl text-sm font-semibold transition-all duration-200"
                    style={{ background:'rgba(0,230,118,0.1)', border:'1px solid rgba(0,230,118,0.25)', color:'#00e676' }}>
                    <ReceiptText size={15} /> View Receipt
                  </button>
                )}
              </div>

              {/* Timeline */}
              <div className="lg:col-span-3 card p-6">
                <h3 className="font-semibold text-white text-sm mb-1">Response Timeline</h3>
                <p className="text-surface-400 text-xs mb-4">
                  {sosTime ? `SOS at ${sosTime.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' })}` : 'No active SOS'}
                </p>
                <div className="relative">
                  {/* Vertical line */}
                  <div className="absolute left-4 top-4 bottom-4 w-px bg-surface-500" />
                  <div className="flex flex-col divide-y divide-surface-700">
                    {timelineSteps.map((step, i) => (
                      <TimelineStep key={step.key}
                        icon={step.icon}
                        label={step.label}
                        done={i < currentIdx}
                        active={statusOrder[i] === sosStatus}
                        time={i < currentIdx ? 'Completed' : statusOrder[i] === sosStatus ? 'In progress…' : null}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Map */}
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-surface-600">
                <h3 className="font-semibold text-white text-sm">Live Tracking Map</h3>
                <div className="flex items-center gap-4 text-xs text-surface-400">
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-accent-500 inline-block" /> Your location</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emergency-500 inline-block" /> Ambulance</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-green-400 inline-block" /> Hospital</span>
                </div>
              </div>
              <Map
                center={[userLocation.lat, userLocation.lng]}
                userLocation={userLocation}
                ambulanceLocation={ambulanceLoc}
                hospitalLocation={selectedHospital ? { lat: selectedHospital.lat, lng: selectedHospital.lng, name: selectedHospital.name } : null}
                hospitals={MOCK_HOSPITALS}
                height="380px"
              />
            </div>

            {/* Hospital options */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-xl text-white">Nearby Hospitals</h3>
                <span className="text-xs text-surface-400">{MOCK_HOSPITALS.length} available</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {MOCK_HOSPITALS.map((h) => (
                  <HospitalCard key={h.id} h={h} selected={selectedHospital?.id === h.id} />
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ── Receipts tab ────────────────────────────── */}
        {activeNav === 'receipts' && (
          <div>
            <h2 className="font-display text-2xl text-white mb-6">Trip Receipts</h2>
            {receipt ? (
              <div className="card card-hover p-5 cursor-pointer flex items-center gap-4"
                   onClick={() => setShowReceipt(true)}>
                <div className="w-12 h-12 rounded-2xl bg-green-500 bg-opacity-15 border border-green-500 border-opacity-25 flex items-center justify-center">
                  <ReceiptText size={20} className="text-green-400" />
                </div>
                <div className="flex-1">
                  <p className="text-white font-semibold text-sm">{receipt.receiptId}</p>
                  <p className="text-surface-400 text-xs">{receipt.hospitalName} · {new Date(receipt.date).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-white font-bold">₹{receipt.totalAmount}</p>
                  <p className="text-green-400 text-xs">Completed</p>
                </div>
                <ChevronRight size={16} className="text-surface-400" />
              </div>
            ) : (
              <div className="card p-12 text-center">
                <ReceiptText size={40} className="text-surface-500 mx-auto mb-4" />
                <p className="text-surface-400">No receipts yet. Completed trips will appear here.</p>
              </div>
            )}
          </div>
        )}

        {/* ── History tab ─────────────────────────────── */}
        {activeNav === 'history' && (
          <div>
            <h2 className="font-display text-2xl text-white mb-6">Trip History</h2>
            <div className="card p-12 text-center">
              <Activity size={40} className="text-surface-500 mx-auto mb-4" />
              <p className="text-surface-400">Your emergency trip history will appear here.</p>
            </div>
          </div>
        )}

        {/* ── Profile tab ─────────────────────────────── */}
        {activeNav === 'profile' && (
          <div className="max-w-lg">
            <h2 className="font-display text-2xl text-white mb-6">My Profile</h2>
            <div className="card p-6 flex flex-col gap-5">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-accent-500 bg-opacity-20 border border-accent-500 border-opacity-30 flex items-center justify-center text-accent-400 font-display text-2xl">
                  {user?.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="text-white text-lg font-semibold">{user?.name}</p>
                  <p className="text-surface-400 text-sm">{user?.email}</p>
                  <div className="status-badge status-assigned mt-1" style={{ fontSize: 11 }}>PATIENT</div>
                </div>
              </div>
              <div className="divider" />
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Member Since', value: '2024' },
                  { label: 'Total SOS', value: '1' },
                  { label: 'Hospitals Visited', value: '1' },
                  { label: 'Account Status', value: 'Active' },
                ].map(({ label, value }) => (
                  <div key={label} className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <p className="text-surface-400 text-xs">{label}</p>
                    <p className="text-white font-semibold text-sm mt-0.5">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
             onClick={() => setSidebarOpen(false)} />
      )}

      {showReceipt && receipt && (
        <ReceiptModal receipt={receipt} onClose={() => setShowReceipt(false)} />
      )}

      <Chatbot />
    </div>
  );
};

export default UserDashboard;
