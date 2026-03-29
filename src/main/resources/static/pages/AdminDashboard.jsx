import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, Users, Ambulance, BarChart3, Settings,
  Shield, TrendingUp, AlertTriangle, CheckCircle,
  LogOut, RefreshCw, Eye, Ban
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Chatbot from '../components/Chatbot';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, Cell, AreaChart, Area, CartesianGrid
} from 'recharts';

/* ── KPI card ─────────────────────────────────────────────────── */
const KPICard = ({ icon, label, value, change, colorClass, color }) => (
  <div className={`stat-card ${colorClass}`}>
    <div className="flex items-start justify-between mb-3">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
           style={{ background: `${color}15`, border: `1px solid ${color}25` }}>
        {React.createElement(icon, { size: 18, style: { color } })}
      </div>
      {change !== undefined && (
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
              style={{ background: change >= 0 ? 'rgba(0,230,118,0.1)' : 'rgba(229,57,53,0.1)', color: change >= 0 ? '#00e676' : '#e53935' }}>
          {change >= 0 ? '+' : ''}{change}%
        </span>
      )}
    </div>
    <p className="font-display text-3xl text-white">{value}</p>
    <p className="text-surface-400 text-xs mt-1">{label}</p>
  </div>
);

/* ── User row ─────────────────────────────────────────────────── */
const UserRow = ({ u }) => {
  const roleColors = { USER:'#42a5f5', DRIVER:'#00e676', HOSPITAL:'#ffab40', ADMIN:'#ab47bc' };
  return (
    <tr className="border-b border-surface-700 hover:bg-surface-600 hover:bg-opacity-30 transition-colors">
      <td className="py-3 px-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
               style={{ background: `${roleColors[u.role]}18`, color: roleColors[u.role] }}>
            {u.name?.[0]}
          </div>
          <div>
            <p className="text-white text-sm font-medium">{u.name}</p>
            <p className="text-surface-500 text-xs">{u.email}</p>
          </div>
        </div>
      </td>
      <td className="py-3 px-4">
        <span className="status-badge text-xs" style={{ background: `${roleColors[u.role]}12`, color: roleColors[u.role], border: `1px solid ${roleColors[u.role]}25` }}>
          {u.role}
        </span>
      </td>
      <td className="py-3 px-4">
        <div className={`flex items-center gap-1.5 text-xs ${u.active ? 'text-green-400' : 'text-surface-500'}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${u.active ? 'bg-green-400' : 'bg-surface-500'}`} />
          {u.active ? 'Active' : 'Inactive'}
        </div>
      </td>
      <td className="py-3 px-4 text-surface-400 text-xs">{u.lastSeen}</td>
      <td className="py-3 px-4">
        <div className="flex gap-2">
          <button className="w-7 h-7 rounded-lg bg-surface-600 flex items-center justify-center text-surface-400 hover:text-white transition-colors">
            <Eye size={12} />
          </button>
          <button className="w-7 h-7 rounded-lg bg-emergency-500 bg-opacity-10 flex items-center justify-center text-emergency-500 hover:bg-opacity-20 transition-colors">
            <Ban size={12} />
          </button>
        </div>
      </td>
    </tr>
  );
};

/* ── Main ─────────────────────────────────────────────────────── */
const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [activeNav, setActiveNav] = useState('dashboard');

  const areaData = [
    { h: '00', sos: 2,  drivers: 8  },
    { h: '03', sos: 1,  drivers: 5  },
    { h: '06', sos: 3,  drivers: 10 },
    { h: '09', sos: 8,  drivers: 18 },
    { h: '12', sos: 12, drivers: 22 },
    { h: '15', sos: 10, drivers: 20 },
    { h: '18', sos: 15, drivers: 25 },
    { h: '21', sos: 7,  drivers: 14 },
    { h: 'Now',sos: 4,  drivers: 12 },
  ];

  const donutData = [
    { name: 'Completed', value: 187, color: '#00e676' },
    { name: 'Active',    value: 4,   color: '#42a5f5' },
    { name: 'Cancelled', value: 21,  color: '#e53935' },
    { name: 'Pending',   value: 8,   color: '#ffab40' },
  ];

  const users = [
    { name:'Priya Sharma',  email:'priya@mail.com',     role:'USER',     active:true,  lastSeen:'2 min ago' },
    { name:'Rahul Sharma',  email:'rahul@driver.com',   role:'DRIVER',   active:true,  lastSeen:'5 min ago' },
    { name:'Dr. Mehta',     email:'mehta@apollo.com',   role:'HOSPITAL', active:true,  lastSeen:'12 min ago' },
    { name:'Sunita Das',    email:'sunita@mail.com',    role:'USER',     active:false, lastSeen:'2h ago' },
    { name:'Arvind Kumar',  email:'arvind@driver.com',  role:'DRIVER',   active:false, lastSeen:'3h ago' },
    { name:'Kokilaben Admin',email:'admin@kh.com',      role:'HOSPITAL', active:true,  lastSeen:'1h ago' },
  ];

  const recentSOS = [
    { id:'4821', user:'Priya Sharma',  driver:'Rahul S.',  hospital:'Apollo', duration:'18min', status:'COMPLETED' },
    { id:'4820', user:'Arun Mehta',    driver:'Vijay K.',  hospital:'Fortis',  duration:'22min', status:'COMPLETED' },
    { id:'4819', user:'R. Nair',       driver:'Pradeep M.',hospital:'Kokilaben', duration:'14min', status:'COMPLETED' },
    { id:'4818', user:'S. Patil',      driver:'N/A',       hospital:'N/A',    duration:'—',     status:'CANCELLED' },
    { id:'4817', user:'A. Khan',       driver:'Deepak S.', hospital:'Hinduja',duration:'31min', status:'COMPLETED' },
  ];

  const NAV = [
    { icon: Activity,   label: 'Overview',  key: 'dashboard' },
    { icon: BarChart3,  label: 'Analytics', key: 'analytics' },
    { icon: Users,      label: 'Users',     key: 'users' },
    { icon: Ambulance,  label: 'SOS Logs',  key: 'logs' },
    { icon: Settings,   label: 'Settings',  key: 'settings' },
  ];

  const tooltipStyle = { background:'#0d1220', border:'1px solid rgba(255,255,255,0.1)', borderRadius:10, color:'#f0f4f8', fontSize:12 };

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
          <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm"
               style={{ background: 'rgba(171,71,188,0.15)', border: '1px solid rgba(171,71,188,0.3)', color: '#ce93d8' }}>
            A
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-semibold truncate">{user?.name || 'Administrator'}</p>
            <p className="text-xs" style={{ color: '#ab47bc' }}>System Admin</p>
          </div>
          <Shield size={14} style={{ color: '#ab47bc', flexShrink: 0 }} />
        </div>

        <nav className="flex-1">
          {NAV.map(({ icon: Icon, label, key }) => (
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

      {/* Main */}
      <main className="main-content">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-2xl text-white">Admin Control Center</h1>
            <p className="text-surface-400 text-sm mt-1">System-wide monitoring & management</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium glass text-surface-300 hover:text-white transition-all">
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {/* ── Overview ──────────────────────────────── */}
        {activeNav === 'dashboard' && (
          <div className="flex flex-col gap-6">

            {/* KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <KPICard icon={AlertTriangle} label="Total SOS Today" value="28" change={12}  colorClass="stat-card-red"    color="#e53935" />
              <KPICard icon={Ambulance}     label="Active Drivers"  value="14" change={3}   colorClass="stat-card-green"  color="#00e676" />
              <KPICard icon={Activity}      label="Hospitals Online" value="8" change={0}   colorClass="stat-card-blue"   color="#42a5f5" />
              <KPICard icon={TrendingUp}    label="Completion Rate"  value="92%" change={5} colorClass="stat-card-orange" color="#ffab40" />
            </div>

            {/* Charts row */}
            <div className="grid lg:grid-cols-3 gap-5">
              {/* Area chart */}
              <div className="lg:col-span-2 card p-5">
                <h3 className="font-semibold text-white text-sm mb-4">24h SOS Activity vs Driver Coverage</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={areaData}>
                    <defs>
                      <linearGradient id="sosGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#e53935" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#e53935" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="driverGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#1976d2" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#1976d2" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="h" tick={{ fill:'#8892a4', fontSize:11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill:'#8892a4', fontSize:11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Area type="monotone" dataKey="sos"     stroke="#e53935" strokeWidth={2} fill="url(#sosGrad)" />
                    <Area type="monotone" dataKey="drivers" stroke="#1976d2" strokeWidth={2} fill="url(#driverGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
                <div className="flex gap-4 justify-center mt-1 text-xs text-surface-400">
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-1.5 rounded bg-emergency-500" /> SOS Calls</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-1.5 rounded bg-accent-500" /> Drivers Online</span>
                </div>
              </div>

              {/* SOS breakdown */}
              <div className="card p-5">
                <h3 className="font-semibold text-white text-sm mb-4">SOS Status Breakdown</h3>
                <div className="flex flex-col gap-3 mt-2">
                  {donutData.map(({ name, value, color }) => {
                    const total = donutData.reduce((s, d) => s + d.value, 0);
                    const pct   = Math.round((value / total) * 100);
                    return (
                      <div key={name}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-surface-300">{name}</span>
                          <span className="font-semibold" style={{ color }}>{value} ({pct}%)</span>
                        </div>
                        <div className="progress-bar">
                          <div className="h-full rounded-full transition-all duration-700"
                               style={{ width: `${pct}%`, background: color }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-5 p-3 rounded-xl text-center"
                     style={{ background: 'rgba(0,230,118,0.08)', border: '1px solid rgba(0,230,118,0.15)' }}>
                  <p className="text-green-400 font-display text-2xl">187</p>
                  <p className="text-surface-400 text-xs">Total Trips This Month</p>
                </div>
              </div>
            </div>

            {/* Recent SOS table */}
            <div className="card overflow-hidden">
              <div className="px-5 py-4 border-b border-surface-600 flex items-center justify-between">
                <h3 className="font-semibold text-white text-sm">Recent SOS Events</h3>
                <button onClick={() => setActiveNav('logs')} className="text-xs text-emergency-400 hover:text-emergency-300 transition-colors">View All →</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-surface-700">
                      {['SOS ID','Patient','Driver','Hospital','Duration','Status'].map(h => (
                        <th key={h} className="py-3 px-4 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {recentSOS.map(s => (
                      <tr key={s.id} className="border-b border-surface-700 hover:bg-surface-600 hover:bg-opacity-30 transition-colors">
                        <td className="py-3 px-4 font-mono text-xs text-surface-300">#{s.id}</td>
                        <td className="py-3 px-4 text-sm text-white">{s.user}</td>
                        <td className="py-3 px-4 text-sm text-surface-300">{s.driver}</td>
                        <td className="py-3 px-4 text-sm text-surface-300">{s.hospital}</td>
                        <td className="py-3 px-4 text-sm text-surface-400">{s.duration}</td>
                        <td className="py-3 px-4">
                          <span className={`status-badge ${s.status === 'COMPLETED' ? 'status-completed' : 'status-arrived'}`}
                                style={{ fontSize: 10, padding: '2px 8px' }}>
                            {s.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── Users tab ──────────────────────────────── */}
        {activeNav === 'users' && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl text-white">User Management</h2>
              <div className="flex gap-2">
                {['ALL','USER','DRIVER','HOSPITAL'].map(r => (
                  <button key={r} className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
                    style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.08)', color:'#8892a4' }}>
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div className="card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-surface-700">
                    {['User','Role','Status','Last Seen','Actions'].map(h => (
                      <th key={h} className="py-3 px-4 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, i) => <UserRow key={i} u={u} />)}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── SOS Logs ───────────────────────────────── */}
        {activeNav === 'logs' && (
          <div>
            <h2 className="font-display text-2xl text-white mb-6">SOS Event Logs</h2>
            <div className="card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-surface-700">
                    {['SOS ID','Patient','Driver','Hospital','Duration','Status'].map(h => (
                      <th key={h} className="py-3 px-4 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recentSOS.map(s => (
                    <tr key={s.id} className="border-b border-surface-700 hover:bg-surface-600 hover:bg-opacity-30 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-xs text-surface-300">#{s.id}</td>
                      <td className="py-3.5 px-4 text-sm text-white">{s.user}</td>
                      <td className="py-3.5 px-4 text-sm text-surface-300">{s.driver}</td>
                      <td className="py-3.5 px-4 text-sm text-surface-300">{s.hospital}</td>
                      <td className="py-3.5 px-4 text-sm text-surface-400">{s.duration}</td>
                      <td className="py-3.5 px-4">
                        <span className={`status-badge ${s.status === 'COMPLETED' ? 'status-completed' : 'status-arrived'}`} style={{ fontSize:10, padding:'2px 8px' }}>
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Settings ───────────────────────────────── */}
        {activeNav === 'settings' && (
          <div className="max-w-lg flex flex-col gap-5">
            <h2 className="font-display text-2xl text-white">System Settings</h2>
            {[
              { label: 'Max Dispatch Radius', value: '15 km', desc: 'Maximum distance for driver dispatch' },
              { label: 'SOS Hold Duration',   value: '1.5 sec', desc: 'Time user must hold SOS button' },
              { label: 'Driver Timeout',      value: '30 sec', desc: 'Time before reassigning to next driver' },
              { label: 'ETA Threshold Alert', value: '15 min', desc: 'Alert admin if ETA exceeds this' },
            ].map(({ label, value, desc }) => (
              <div key={label} className="card p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-white text-sm font-medium">{label}</p>
                  <p className="text-surface-400 text-xs mt-0.5">{desc}</p>
                </div>
                <div className="px-3 py-1.5 rounded-lg glass text-white font-mono text-sm flex-shrink-0">{value}</div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Chatbot />
    </div>
  );
};

export default AdminDashboard;
