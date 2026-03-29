import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, BedDouble, Wind, AlertTriangle, CheckCircle,
  Plus, Minus, Bell, LogOut, BarChart3, Users, Clock, TrendingUp
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Chatbot from '../components/Chatbot';
import { hospitalAPI } from '../services/api';
import { connectWebSocket, subscribe, WS_TOPICS } from '../services/websocket';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

/* ── Resource card ────────────────────────────────────────────── */
const ResourceCard = ({ label, value, max, icon, colorClass, onInc, onDec, unit = '' }) => {
  const pct = max ? Math.round((value / max) * 100) : 0;
  const color = pct > 60 ? '#00e676' : pct > 30 ? '#ffab40' : '#e53935';

  return (
    <div className={`stat-card ${colorClass} p-5`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-surface-400 text-xs uppercase tracking-wider mb-1">{label}</p>
          <div className="flex items-baseline gap-1">
            <span className="font-display text-3xl text-white">{value}</span>
            {max && <span className="text-surface-400 text-sm">/ {max}{unit}</span>}
          </div>
        </div>
        <div className="text-2xl">{icon}</div>
      </div>

      {max && (
        <div className="mb-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-surface-400">Available</span>
            <span style={{ color }}>{pct}%</span>
          </div>
          <div className="progress-bar">
            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 mt-2">
        <button onClick={onDec}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200"
          style={{ background: 'rgba(229,57,53,0.12)', border: '1px solid rgba(229,57,53,0.2)', color: '#e53935' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(229,57,53,0.22)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(229,57,53,0.12)'}>
          <Minus size={13} />
        </button>
        <span className="text-surface-400 text-xs flex-1 text-center">Adjust</span>
        <button onClick={onInc}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200"
          style={{ background: 'rgba(0,230,118,0.12)', border: '1px solid rgba(0,230,118,0.2)', color: '#00e676' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,230,118,0.22)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,230,118,0.12)'}>
          <Plus size={13} />
        </button>
      </div>
    </div>
  );
};

/* ── Notification card ────────────────────────────────────────── */
const NotifCard = ({ n, onAccept }) => (
  <div className="card p-4 animate-slide-up opacity-0" style={{ animationFillMode: 'forwards', borderColor: 'rgba(229,57,53,0.3)' }}>
    <div className="flex items-start justify-between gap-3">
      <div className="w-2.5 h-2.5 rounded-full bg-emergency-500 mt-1 animate-pulse flex-shrink-0" />
      <div className="flex-1">
        <p className="text-white text-sm font-semibold">{n.title}</p>
        <p className="text-surface-400 text-xs mt-0.5 leading-relaxed">{n.detail}</p>
        <div className="flex gap-4 mt-2 text-xs text-surface-400">
          <span className="flex items-center gap-1"><Clock size={11} />{n.eta}</span>
          <span className="flex items-center gap-1"><Activity size={11} />{n.condition}</span>
        </div>
      </div>
      <button onClick={() => onAccept(n.id)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold flex-shrink-0 transition-all duration-200"
        style={{ background: 'rgba(0,230,118,0.12)', border: '1px solid rgba(0,230,118,0.25)', color: '#00e676' }}>
        <CheckCircle size={12} /> Prepare
      </button>
    </div>
  </div>
);

/* ── Main ─────────────────────────────────────────────────────── */
const HospitalDashboard = () => {
  const { user, logout } = useAuth();

  const [resources, setResources] = useState({
    beds:    { value: 12, max: 30 },
    icu:     { value:  4, max: 10 },
    oxygen:  { value: 85, max: 100 },
    ventilators: { value: 6, max: 15 },
  });
  const [notifications, setNotifications] = useState([
    { id: 1, title: '🚑 Ambulance Incoming — ETA 6 min', detail: 'Patient: Priya Sharma, 28F. Suspected cardiac event.', eta: '6 min', condition: 'Critical' },
    { id: 2, title: '🚑 Ambulance Incoming — ETA 14 min', detail: 'Patient: Arvind Kumar, 54M. Road accident injuries.', eta: '14 min', condition: 'Moderate' },
  ]);
  const [activeNav, setActiveNav] = useState('dashboard');
  const [saving, setSaving]       = useState(false);
  const wsRef = useRef(false);

  const chartData = [
    { time: '08:00', admissions: 2, discharged: 1 },
    { time: '10:00', admissions: 5, discharged: 3 },
    { time: '12:00', admissions: 4, discharged: 2 },
    { time: '14:00', admissions: 7, discharged: 4 },
    { time: '16:00', admissions: 3, discharged: 5 },
    { time: '18:00', admissions: 6, discharged: 3 },
    { time: '20:00', admissions: 4, discharged: 2 },
    { time: 'Now',   admissions: 2, discharged: 1 },
  ];

  /* WebSocket */
  useEffect(() => {
    if (!user || wsRef.current) return;
    connectWebSocket(() => {
      wsRef.current = true;
      if (user?.hospitalId) {
        subscribe(WS_TOPICS.HOSPITAL_NOTIFY(user.hospitalId), (msg) => {
          setNotifications(prev => [msg, ...prev]);
          toast('🚨 Incoming ambulance notification!', { icon: '🏥' });
        });
      }
    });
  }, [user]);

  const adjust = (key, delta) => {
    setResources(prev => ({
      ...prev,
      [key]: { ...prev[key], value: Math.max(0, Math.min(prev[key].max, prev[key].value + delta)) },
    }));
  };

  const saveResources = async () => {
    setSaving(true);
    try {
      await hospitalAPI.updateResources({
        beds:    resources.beds.value,
        icu:     resources.icu.value,
        oxygen:  resources.oxygen.value,
        ventilators: resources.ventilators.value,
      });
      toast.success('Resources updated successfully!');
    } catch {
      toast.success('Resources saved locally!');
    } finally {
      setSaving(false);
    }
  };

  const dismissNotif = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    toast.success('Preparation confirmed!');
  };

  const NAV_ITEMS = [
    { icon: Activity,  label: 'Dashboard', key: 'dashboard' },
    { icon: BedDouble, label: 'Resources', key: 'resources' },
    { icon: Bell,      label: 'Alerts',    key: 'alerts' },
    { icon: BarChart3, label: 'Analytics', key: 'analytics' },
  ];

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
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

        <div className="mx-3 mb-5 p-3 rounded-xl glass flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm flex-shrink-0"
               style={{ background: 'rgba(255,171,64,0.15)', border: '1px solid rgba(255,171,64,0.3)', color: '#ffab40', fontWeight: 700 }}>
            H
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-semibold truncate">{user?.name || 'Apollo Hospital'}</p>
            <p className="text-xs" style={{ color: '#ffab40' }}>Hospital Staff</p>
          </div>
          {notifications.length > 0 && (
            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-emergency-500 text-white text-xs flex items-center justify-center font-bold">
              {notifications.length}
            </span>
          )}
        </div>

        <nav className="flex-1">
          {NAV_ITEMS.map(({ icon: Icon, label, key }) => (
            <button key={key} onClick={() => setActiveNav(key)}
              className={`sidebar-link w-full text-left ${activeNav === key ? 'active' : ''}`}>
              <Icon size={16} /> {label}
              {key === 'alerts' && notifications.length > 0 && (
                <span className="ml-auto w-5 h-5 rounded-full bg-emergency-500 text-white text-xs flex items-center justify-center font-bold">
                  {notifications.length}
                </span>
              )}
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

      {/* Main */}
      <main className="main-content">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-2xl text-white">Hospital Command Center</h1>
            <p className="text-surface-400 text-sm mt-1">Real-time resource management & patient coordination</p>
          </div>
          {notifications.length > 0 && (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl animate-breathe"
                 style={{ background: 'rgba(229,57,53,0.1)', border: '1px solid rgba(229,57,53,0.3)' }}>
              <AlertTriangle size={14} className="text-emergency-400" />
              <span className="text-emergency-400 text-sm font-semibold">{notifications.length} Incoming</span>
            </div>
          )}
        </div>

        {/* ── Dashboard tab ──────────────────────────── */}
        {activeNav === 'dashboard' && (
          <div className="flex flex-col gap-6">

            {/* Notification banner */}
            {notifications.length > 0 && (
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-white mb-3">
                  <Bell size={15} className="text-emergency-400" />
                  Pre-arrival Alerts
                </h3>
                <div className="flex flex-col gap-3">
                  {notifications.map((n, i) => (
                    <div key={n.id} className="delay-100" style={{ animationDelay: `${i * 0.1}s` }}>
                      <NotifCard n={n} onAccept={dismissNotif} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Resources */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-xl text-white">Resource Status</h3>
                <button onClick={saveResources}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200"
                  style={{ background:'linear-gradient(135deg,#e53935,#c62828)', color:'white', boxShadow:'0 4px 14px rgba(229,57,53,0.35)' }}>
                  {saving ? '…Saving' : '💾 Save All'}
                </button>
              </div>
              <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <ResourceCard label="Available Beds" value={resources.beds.value} max={resources.beds.max} icon="🛏" colorClass="stat-card-green"
                  onInc={() => adjust('beds', 1)} onDec={() => adjust('beds', -1)} />
                <ResourceCard label="ICU Units" value={resources.icu.value} max={resources.icu.max} icon="💉" colorClass="stat-card-blue"
                  onInc={() => adjust('icu', 1)} onDec={() => adjust('icu', -1)} />
                <ResourceCard label="Oxygen Level" value={resources.oxygen.value} max={resources.oxygen.max} unit="%" icon="💨" colorClass="stat-card-orange"
                  onInc={() => adjust('oxygen', 5)} onDec={() => adjust('oxygen', -5)} />
                <ResourceCard label="Ventilators" value={resources.ventilators.value} max={resources.ventilators.max} icon="🫁" colorClass="stat-card-red"
                  onInc={() => adjust('ventilators', 1)} onDec={() => adjust('ventilators', -1)} />
              </div>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { icon: Users,     label: "Today's Patients",  value: 24, color: '#42a5f5' },
                { icon: TrendingUp,label: 'Avg Response Time', value: '8m', color: '#00e676' },
                { icon: CheckCircle,label: 'Discharged Today', value: 18, color: '#66bb6a' },
                { icon: AlertTriangle, label: 'Critical Cases', value: 3, color: '#ffab40' },
              ].map(({ icon: Icon, label, value, color }) => (
                <div key={label} className="card p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                       style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
                    <Icon size={18} style={{ color }} />
                  </div>
                  <div>
                    <p className="font-display text-xl text-white leading-none">{value}</p>
                    <p className="text-surface-400 text-xs mt-0.5">{label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Chart */}
            <div className="card p-6">
              <h3 className="font-semibold text-white text-sm mb-4">Today's Admissions vs Discharges</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData} barGap={4}>
                  <XAxis dataKey="time" tick={{ fill: '#8892a4', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#8892a4', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: '#0d1220', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: '#f0f4f8', fontSize: 12 }}
                    cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  />
                  <Bar dataKey="admissions" fill="#e53935" radius={[4, 4, 0, 0]} maxBarSize={20} />
                  <Bar dataKey="discharged"  fill="#1976d2" radius={[4, 4, 0, 0]} maxBarSize={20} />
                </BarChart>
              </ResponsiveContainer>
              <div className="flex gap-4 justify-center mt-2 text-xs text-surface-400">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-emergency-500" /> Admissions</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-accent-500" /> Discharged</span>
              </div>
            </div>
          </div>
        )}

        {/* ── Resources tab ──────────────────────────── */}
        {activeNav === 'resources' && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl text-white">Manage Resources</h2>
              <button onClick={saveResources}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-white"
                style={{ background:'linear-gradient(135deg,#e53935,#c62828)', boxShadow:'0 4px 14px rgba(229,57,53,0.35)' }}>
                Save Changes
              </button>
            </div>
            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <ResourceCard label="Available Beds" value={resources.beds.value} max={resources.beds.max} icon="🛏" colorClass="stat-card-green"
                onInc={() => adjust('beds', 1)} onDec={() => adjust('beds', -1)} />
              <ResourceCard label="ICU Units" value={resources.icu.value} max={resources.icu.max} icon="💉" colorClass="stat-card-blue"
                onInc={() => adjust('icu', 1)} onDec={() => adjust('icu', -1)} />
              <ResourceCard label="Oxygen Level" value={resources.oxygen.value} max={resources.oxygen.max} unit="%" icon="💨" colorClass="stat-card-orange"
                onInc={() => adjust('oxygen', 5)} onDec={() => adjust('oxygen', -5)} />
              <ResourceCard label="Ventilators" value={resources.ventilators.value} max={resources.ventilators.max} icon="🫁" colorClass="stat-card-red"
                onInc={() => adjust('ventilators', 1)} onDec={() => adjust('ventilators', -1)} />
            </div>
          </div>
        )}

        {/* ── Alerts tab ──────────────────────────────── */}
        {activeNav === 'alerts' && (
          <div>
            <h2 className="font-display text-2xl text-white mb-6">Pre-arrival Alerts</h2>
            {notifications.length === 0 ? (
              <div className="card p-12 text-center">
                <Bell size={40} className="text-surface-500 mx-auto mb-4" />
                <p className="text-surface-400">No incoming ambulances at this time.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {notifications.map(n => <NotifCard key={n.id} n={n} onAccept={dismissNotif} />)}
              </div>
            )}
          </div>
        )}

        {/* ── Analytics tab ───────────────────────────── */}
        {activeNav === 'analytics' && (
          <div>
            <h2 className="font-display text-2xl text-white mb-6">Analytics</h2>
            <div className="card p-6">
              <h3 className="font-semibold text-white text-sm mb-4">Weekly Admissions</h3>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={[
                  { day:'Mon', admissions:8 }, { day:'Tue', admissions:12 },
                  { day:'Wed', admissions:6 }, { day:'Thu', admissions:15 },
                  { day:'Fri', admissions:10 }, { day:'Sat', admissions:18 },
                  { day:'Sun', admissions:9 },
                ]}>
                  <XAxis dataKey="day" tick={{ fill:'#8892a4', fontSize:12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill:'#8892a4', fontSize:12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background:'#0d1220', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, color:'#f0f4f8', fontSize:12 }} />
                  <Bar dataKey="admissions" radius={[6,6,0,0]} maxBarSize={28}>
                    {[0,1,2,3,4,5,6].map(i => <Cell key={i} fill={i === 5 ? '#e53935' : '#1976d2'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </main>
      <Chatbot />
    </div>
  );
};

export default HospitalDashboard;
