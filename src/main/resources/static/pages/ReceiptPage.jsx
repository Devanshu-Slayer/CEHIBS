import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Share2, CheckCircle, MapPin, Clock, Ambulance, Printer } from 'lucide-react';
import { receiptAPI } from '../services/api';
import { Spinner } from '../components/Loader';
import { format } from 'date-fns';

const ReceiptPage = () => {
  const { sosId } = useParams();
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);

  /* Mock receipt for demo */
  const mockReceipt = {
    receiptId:    `CEHIBS-${Date.now().toString().slice(-6)}`,
    patientName:  'Priya Sharma',
    date:         new Date(),
    pickupAddress:'14-B Juhu Tara Road, Mumbai',
    dropAddress:  'Apollo Emergency Center, Andheri',
    distance:     4.2,
    duration:     '18 mins',
    driverName:   'Rahul Sharma',
    ambulanceNo:  'MH-01 AM 4821',
    hospitalName: 'Apollo Emergency Center',
    lineItems: [
      { label: 'Base Fare',                      amount: 250.00 },
      { label: 'Distance Charge (4.2 km × ₹18)', amount: 75.60  },
      { label: 'Emergency Response Fee',          amount: 150.00 },
      { label: 'Medical Equipment Use',           amount: 100.00 },
      { label: 'Hospital Coordination Fee',       amount: 50.00  },
    ],
    gst:           31.28,
    totalAmount:   656.88,
    paymentMethod: 'Billed to Account',
    sosId:         sosId || '4821',
  };

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await receiptAPI.getBySOSId(sosId || '4821');
        setReceipt(data);
      } catch {
        setReceipt(mockReceipt);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [sosId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-900">
        <Spinner size={40} />
      </div>
    );
  }

  const r = receipt;
  const subtotal = r.lineItems.reduce((s, i) => s + i.amount, 0);

  return (
    <div className="min-h-screen px-4 py-10" style={{ background: '#070b14' }}>
      <div className="fixed inset-0 pointer-events-none"
           style={{ background: 'radial-gradient(ellipse 600px 400px at 50% 0%, rgba(0,230,118,0.05) 0%, transparent 70%)' }} />

      <div className="max-w-2xl mx-auto relative z-10">
        {/* Back */}
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-surface-400 hover:text-white transition-colors text-sm mb-6">
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        {/* Card */}
        <div className="card overflow-hidden animate-scale-in">

          {/* Header */}
          <div className="relative px-8 py-7"
               style={{ background: 'linear-gradient(135deg, #004d26 0%, #00691a 50%, #007f20 100%)' }}>
            <div className="absolute top-0 right-0 w-40 h-40 rounded-full opacity-10"
                 style={{ background: 'radial-gradient(circle, #00e676, transparent)', transform: 'translate(20px,-20px)' }} />

            <div className="flex items-start justify-between relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                     style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <rect x="10" y="3" width="4" height="18" rx="2" fill="white"/>
                    <rect x="3" y="10" width="18" height="4" rx="2" fill="white"/>
                  </svg>
                </div>
                <div>
                  <p className="font-display text-white text-xl">CEHIBS</p>
                  <p className="text-green-200 text-xs">Emergency Invoice</p>
                </div>
              </div>

              <div className="text-right">
                <div className="flex items-center gap-1.5 justify-end mb-1">
                  <CheckCircle size={15} className="text-green-300" />
                  <span className="text-green-200 text-sm font-semibold">Trip Completed</span>
                </div>
                <p className="text-green-300 text-xs font-mono">{r.receiptId}</p>
              </div>
            </div>

            {/* Amount highlight */}
            <div className="mt-6 relative z-10">
              <p className="text-green-300 text-xs uppercase tracking-wider mb-1">Total Amount</p>
              <p className="font-display text-4xl text-white">₹{r.totalAmount.toFixed(2)}</p>
              <p className="text-green-200 text-xs mt-1">{r.paymentMethod}</p>
            </div>
          </div>

          {/* Body */}
          <div className="px-8 py-6 flex flex-col gap-6">

            {/* Meta row */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Date',       value: format(new Date(r.date), 'dd MMM yyyy') },
                { label: 'Time',       value: format(new Date(r.date), 'HH:mm') },
                { label: 'Duration',   value: r.duration },
              ].map(({ label, value }) => (
                <div key={label} className="p-3 rounded-xl text-center"
                     style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <p className="text-surface-400 text-xs mb-0.5">{label}</p>
                  <p className="text-white font-semibold text-sm">{value}</p>
                </div>
              ))}
            </div>

            {/* Patient */}
            <div className="p-4 rounded-xl"
                 style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <p className="text-surface-400 text-xs uppercase tracking-wider mb-2">Patient</p>
              <p className="text-white font-semibold">{r.patientName}</p>
              <p className="text-surface-400 text-xs mt-0.5">SOS ID: #{r.sosId}</p>
            </div>

            {/* Trip route */}
            <div className="p-4 rounded-xl"
                 style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <p className="text-surface-400 text-xs uppercase tracking-wider mb-3">Route</p>
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center mt-0.5 gap-1">
                  <div className="w-3 h-3 rounded-full bg-accent-500 flex-shrink-0" />
                  <div className="w-0.5 h-8 bg-surface-500" />
                  <div className="w-3 h-3 rounded-full bg-emergency-500 flex-shrink-0" />
                </div>
                <div className="flex flex-col gap-5">
                  <div>
                    <p className="text-surface-400 text-xs">Pickup</p>
                    <p className="text-white text-sm">{r.pickupAddress}</p>
                  </div>
                  <div>
                    <p className="text-surface-400 text-xs">Drop-off</p>
                    <p className="text-white text-sm">{r.dropAddress}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-5 mt-4 pt-3 border-t border-surface-700">
                <span className="flex items-center gap-1.5 text-surface-400 text-xs"><MapPin size={12} />{r.distance} km</span>
                <span className="flex items-center gap-1.5 text-surface-400 text-xs"><Clock size={12} />{r.duration}</span>
                <span className="flex items-center gap-1.5 text-surface-400 text-xs"><Ambulance size={12} />{r.ambulanceNo}</span>
              </div>
            </div>

            {/* Driver & Hospital */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <p className="text-surface-400 text-xs mb-1">Driver</p>
                <p className="text-white text-sm font-medium">{r.driverName}</p>
              </div>
              <div className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <p className="text-surface-400 text-xs mb-1">Hospital</p>
                <p className="text-white text-sm font-medium leading-tight">{r.hospitalName}</p>
              </div>
            </div>

            {/* Divider */}
            <div className="divider" />

            {/* Fare breakdown */}
            <div>
              <p className="text-surface-400 text-xs uppercase tracking-wider mb-3">Fare Breakdown</p>
              {r.lineItems.map((item, i) => (
                <div key={i} className="flex justify-between items-center py-2.5 border-b text-sm"
                     style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                  <span className="text-surface-300">{item.label}</span>
                  <span className="text-white font-medium">₹{item.amount.toFixed(2)}</span>
                </div>
              ))}

              {/* Subtotal */}
              <div className="flex justify-between items-center py-2.5 border-b text-sm"
                   style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                <span className="text-surface-400">Subtotal</span>
                <span className="text-surface-300">₹{subtotal.toFixed(2)}</span>
              </div>

              {/* GST */}
              <div className="flex justify-between items-center py-2.5 border-b text-sm"
                   style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                <span className="text-surface-400">GST (5%)</span>
                <span className="text-surface-300">₹{r.gst.toFixed(2)}</span>
              </div>
            </div>

            {/* Total */}
            <div className="flex justify-between items-center p-5 rounded-2xl"
                 style={{ background: 'linear-gradient(135deg, rgba(0,230,118,0.1), rgba(0,230,118,0.05))', border: '1px solid rgba(0,230,118,0.2)' }}>
              <div>
                <p className="text-surface-400 text-xs">Total Amount Charged</p>
                <p className="text-xs text-surface-500 mt-0.5">{r.paymentMethod}</p>
              </div>
              <p className="font-display text-3xl text-white">₹{r.totalAmount.toFixed(2)}</p>
            </div>

            {/* Legal */}
            <p className="text-surface-500 text-xs text-center leading-relaxed">
              This is an official CEHIBS emergency trip receipt. For billing disputes, contact support@cehibs.com.
              All charges are as per CEHIBS Emergency Transport Tariff v3.2.
            </p>

            {/* Action buttons */}
            <div className="flex gap-3">
              <button onClick={() => window.print()}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all duration-200"
                style={{ background: 'rgba(25,118,210,0.12)', border: '1px solid rgba(25,118,210,0.25)', color: '#42a5f5' }}>
                <Printer size={15} /> Print / PDF
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all duration-200"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f0f4f8' }}>
                <Share2 size={15} /> Share
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all duration-200"
                style={{ background: 'rgba(0,230,118,0.1)', border: '1px solid rgba(0,230,118,0.2)', color: '#00e676' }}>
                <Download size={15} /> Download
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceiptPage;
