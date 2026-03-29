import React, { useRef } from 'react';
import { X, Download, Share2, CheckCircle, MapPin, Clock, Ambulance } from 'lucide-react';
import { format } from 'date-fns';

const ReceiptModal = ({ receipt, onClose }) => {
  const printRef = useRef(null);

  if (!receipt) return null;

  const {
    receiptId   = 'CEHIBS-2024-4821',
    patientName = 'John Doe',
    date        = new Date(),
    pickupAddress = '12 MG Road, Andheri West',
    dropAddress   = 'Apollo Emergency Center',
    distance      = 4.2,
    duration      = '18 mins',
    driverName    = 'Rahul Sharma',
    ambulanceNo   = 'MH-01 AM 4821',
    hospitalName  = 'Apollo Emergency Center',
    lineItems = [
      { label: 'Base Fare',            amount: 250 },
      { label: 'Distance Charge (4.2 km × ₹18)', amount: 75.6 },
      { label: 'Emergency Response Fee', amount: 150 },
      { label: 'Medical Equipment Use',  amount: 100 },
      { label: 'Hospital Coordination',  amount: 50 },
    ],
    gst           = 11.33,
    totalAmount   = 636.93,
    paymentMethod = 'Billed to Account',
    status        = 'COMPLETED',
  } = receipt;

  const subtotal = lineItems.reduce((s, i) => s + i.amount, 0);

  const handlePrint = () => {
    const content = printRef.current.innerHTML;
    const win = window.open('', '', 'width=900,height=700');
    win.document.write(`
    <html>
      <head><title>Receipt</title></head>
      <body>${content}</body>
    </html>
  `);
    win.document.close();
    win.print();
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4"
         style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
         onClick={onClose}>

      <div className="receipt-modal w-full overflow-hidden animate-scale-in" ref={printRef}
           onClick={e => e.stopPropagation()} style={{ maxWidth: 520 }}>

        {/* Header */}
        <div className="relative px-6 py-5"
             style={{ background: 'linear-gradient(135deg, #e53935 0%, #b71c1c 100%)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white bg-opacity-20 flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <rect x="8" y="2" width="4" height="16" rx="2" fill="white"/>
                  <rect x="2" y="8" width="16" height="4" rx="2" fill="white"/>
                </svg>
              </div>
              <div>
                <p className="text-white font-display text-lg leading-none">CEHIBS</p>
                <p className="text-red-200 text-xs mt-0.5">Emergency Invoice</p>
              </div>
            </div>
            <button onClick={onClose}
              className="w-8 h-8 rounded-full bg-white bg-opacity-20 flex items-center justify-center text-white hover:bg-opacity-30 transition-all">
              <X size={15} />
            </button>
          </div>

          {/* Status badge */}
          <div className="mt-4 flex items-center gap-2">
            <CheckCircle size={16} className="text-green-300" />
            <span className="text-green-200 text-sm font-semibold">Trip Completed Successfully</span>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto" style={{ maxHeight: 'calc(90vh - 160px)' }}>
          {/* Receipt meta */}
          <div className="px-6 py-4 flex items-center justify-between border-b border-surface-600">
            <div>
              <p className="text-surface-400 text-xs uppercase tracking-wider">Receipt ID</p>
              <p className="text-white font-mono text-sm font-medium mt-0.5">{receiptId}</p>
            </div>
            <div className="text-right">
              <p className="text-surface-400 text-xs uppercase tracking-wider">Date</p>
              <p className="text-white text-sm font-medium mt-0.5">{format(new Date(date), 'dd MMM yyyy, HH:mm')}</p>
            </div>
          </div>

          {/* Patient info */}
          <div className="px-6 py-4 border-b border-surface-600">
            <p className="text-surface-400 text-xs uppercase tracking-wider mb-3">Patient</p>
            <p className="text-white font-semibold text-sm">{patientName}</p>
          </div>

          {/* Trip details */}
          <div className="px-6 py-4 border-b border-surface-600">
            <p className="text-surface-400 text-xs uppercase tracking-wider mb-3">Trip Details</p>
            <div className="flex items-start gap-3 mb-3">
              <div className="flex flex-col items-center mt-0.5">
                <div className="w-2.5 h-2.5 rounded-full bg-accent-500" />
                <div className="w-px h-10 bg-surface-500 my-1" />
                <div className="w-2.5 h-2.5 rounded-full bg-emergency-500" />
              </div>
              <div className="flex flex-col gap-3">
                <div>
                  <p className="text-xs text-surface-400">Pickup</p>
                  <p className="text-sm text-white">{pickupAddress}</p>
                </div>
                <div>
                  <p className="text-xs text-surface-400">Drop-off</p>
                  <p className="text-sm text-white">{dropAddress}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-6 mt-3">
              <div className="flex items-center gap-1.5">
                <MapPin size={13} className="text-surface-400" />
                <span className="text-xs text-surface-300">{distance} km</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock size={13} className="text-surface-400" />
                <span className="text-xs text-surface-300">{duration}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Ambulance size={13} className="text-surface-400" />
                <span className="text-xs text-surface-300">{ambulanceNo}</span>
              </div>
            </div>
          </div>

          {/* Driver & Hospital */}
          <div className="px-6 py-4 grid grid-cols-2 gap-4 border-b border-surface-600">
            <div className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <p className="text-surface-400 text-xs mb-1">Driver</p>
              <p className="text-white text-sm font-medium">{driverName}</p>
            </div>
            <div className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <p className="text-surface-400 text-xs mb-1">Hospital</p>
              <p className="text-white text-sm font-medium" style={{ fontSize: 11 }}>{hospitalName}</p>
            </div>
          </div>

          {/* Fare breakdown */}
          <div className="px-6 py-4">
            <p className="text-surface-400 text-xs uppercase tracking-wider mb-3">Fare Breakdown</p>
            {lineItems.map((item, i) => (
              <div key={i} className="receipt-row">
                <span className="text-surface-300">{item.label}</span>
                <span className="text-white font-medium">₹{item.amount.toFixed(2)}</span>
              </div>
            ))}
            <div className="receipt-row">
              <span className="text-surface-300">GST (5%)</span>
              <span className="text-white font-medium">₹{gst.toFixed(2)}</span>
            </div>
          </div>

          {/* Total */}
          <div className="px-6 pb-4">
            <div className="receipt-total">
              <span>Total Amount</span>
              <span className="text-gradient-red text-xl">₹{totalAmount.toFixed(2)}</span>
            </div>
            <p className="text-center text-xs text-surface-400 mt-3">
              Payment: <span className="text-surface-300">{paymentMethod}</span>
            </p>
          </div>

          {/* Actions */}
          <div className="px-6 pb-5 flex gap-3">
            <button onClick={handlePrint}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all duration-200"
              style={{ background: 'rgba(25,118,210,0.12)', border: '1px solid rgba(25,118,210,0.25)', color: '#42a5f5' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(25,118,210,0.2)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(25,118,210,0.12)'}>
              <Download size={15} /> Download PDF
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all duration-200"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#f0f4f8' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}>
              <Share2 size={15} /> Share
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceiptModal;
