import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';
import { FileText, Calendar, ArrowRightLeft, CreditCard, ChevronRight, HelpCircle } from 'lucide-react';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [transferReason, setTransferReason] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);

  useEffect(() => {
    fetchMyBookings();
  }, []);

  const fetchMyBookings = async () => {
    try {
      const res = await api.get('/bookings/my');
      setBookings(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleListForTransfer = async (e) => {
    e.preventDefault();
    if (!selectedBooking) return;
    try {
      await api.post('/transfers/list', {
        booking_id: selectedBooking.id,
        reason: transferReason
      });
      toast.success('Booking successfully listed on the Transfer Marketplace!');
      setTransferReason('');
      setSelectedBooking(null);
      fetchMyBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error listing transfer');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">My Bookings</h1>
        <p className="text-slate-500 mt-1">Track check-in timelines, complete payments, or list rooms for transfer takeover.</p>
      </div>

      {bookings.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <Calendar className="h-8 w-8 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 text-sm">You have no booking records listed.</p>
          <Link to="/properties" className="inline-flex items-center justify-center px-4 py-2 mt-4 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors">
            Discover Hostels
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {bookings.map(b => (
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between" key={b.id}>
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-800">Booking #{b.id}</h3>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${b.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : b.status === 'pending' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-rose-50 text-rose-700 border border-rose-200'} border`}>
                    {b.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 font-semibold">
                  <p>Property Code: <strong className="text-slate-800">SP-{b.property_id}</strong></p>
                  <p>Check-in: <strong className="text-slate-800">{new Date(b.start_date).toLocaleDateString()}</strong></p>
                  <p>Check-out: <strong className="text-slate-800">{new Date(b.end_date).toLocaleDateString()}</strong></p>
                </div>
              </div>

              <div className="flex gap-2 mt-6 border-t border-slate-100 pt-4">
                {b.status === 'pending' && (
                  <Link
                    to={`/payment/${b.id}`}
                    className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm"
                  >
                    <CreditCard className="h-3.5 w-3.5 mr-1" /> Pay Now
                  </Link>
                )}
                {b.status === 'confirmed' && (
                  <button
                    onClick={() => setSelectedBooking(b)}
                    className="inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold text-amber-600 bg-amber-50 hover:bg-amber-100 rounded-lg border border-amber-100 transition-colors shadow-sm"
                  >
                    <ArrowRightLeft className="h-3.5 w-3.5 mr-1" /> Transfer Room
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xl max-w-sm w-full p-6 space-y-4 m-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h2 className="text-md font-bold text-slate-800">Transfer Booking #{selectedBooking.id}</h2>
              <button onClick={() => setSelectedBooking(null)} className="text-slate-400 hover:text-slate-600 font-bold">×</button>
            </div>

            <form onSubmit={handleListForTransfer} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Reason for Move Out</label>
                <textarea
                  placeholder="Explain why you are transferring early..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 min-h-[100px]"
                  value={transferReason}
                  onChange={(e) => setTransferReason(e.target.value)}
                  required
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  List Room Swap
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyBookings;
