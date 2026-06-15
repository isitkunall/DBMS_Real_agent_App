import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { ArrowRightLeft, ShieldAlert, Sparkles, HelpCircle, User, Calendar, MapPin, DollarSign, Plus } from 'lucide-react';

const RoomTransfers = () => {
  const [transfers, setTransfers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listReason, setListReason] = useState('');
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const { user } = useContext(AuthContext);

  const fetchTransfersData = async () => {
    try {
      const [transRes, bookingsRes] = await Promise.all([
        api.get('/transfers/marketplace'),
        user ? api.get('/bookings/my') : Promise.resolve({ data: [] })
      ]);
      setTransfers(transRes.data);
      // Only keep confirmed bookings that aren't already listed
      setBookings(bookingsRes.data.filter(b => b.status === 'confirmed'));
    } catch (err) {
      console.error(err);
      toast.error('Failed to load transfers marketplace data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransfersData();
  }, [user]);

  const handleListTransfer = async (e) => {
    e.preventDefault();
    if (!selectedBookingId || !listReason) {
      toast.error('Please select a booking and provide a reason');
      return;
    }
    try {
      await api.post('/transfers/list', {
        booking_id: parseInt(selectedBookingId),
        reason: listReason
      });
      toast.success('Your booking has been listed for transfer takeover!');
      setListReason('');
      setSelectedBookingId('');
      fetchTransfersData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error listing booking for transfer');
    }
  };

  const handleRequestTakeover = async (transferId) => {
    if (!user) {
      toast.error('Please login to request a room takeover');
      return;
    }
    try {
      await api.post('/transfers/request', { transfer_id: transferId });
      toast.success('Room takeover requested successfully! Tenant/Agent approval pending.');
      fetchTransfersData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error requesting takeover');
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
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Room Transfer Board</h1>
          <p className="text-slate-500 mt-1">Need to leave early? Swap or list your booking for takeover by verified students.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Wall: Available Swaps */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-500" /> Active Swap Listings
            </h2>

            {transfers.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-slate-500 text-sm">No bookings are currently listed for takeover swap.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {transfers.map(t => (
                  <div key={t.id} className="p-6 bg-slate-50/50 rounded-2xl border border-slate-100 flex flex-col md:flex-row justify-between gap-6 hover:shadow-sm hover:border-slate-200 transition-all">
                    <div className="space-y-3 flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                            Booking Swap #{t.id}
                          </span>
                          <h3 className="text-lg font-bold text-slate-800 mt-2">{t.property_title || `Room #${t.propertyId}`}</h3>
                          <p className="text-xs text-slate-400 font-semibold flex items-center gap-1 mt-1">
                            <MapPin className="h-3.5 w-3.5" /> {t.city || 'StaySphere Location'}
                          </p>
                        </div>
                      </div>

                      <div className="p-3 bg-white rounded-xl border border-slate-100 text-xs text-slate-600">
                        <strong className="text-slate-700 block mb-1">Reason for Move Out:</strong>
                        "{t.reason}"
                      </div>

                      <div className="flex gap-4 text-xs text-slate-500 font-medium">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" /> {new Date(t.start_date).toLocaleDateString()} to {new Date(t.end_date).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <User className="h-3.5 w-3.5" /> Tenant: {t.current_tenant || 'StaySphere Student'}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between items-end md:w-48 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6">
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-slate-400 block">Rent Rate</span>
                        <span className="text-2xl font-extrabold text-indigo-600">₹{t.price}</span>
                      </div>

                      <button
                        onClick={() => handleRequestTakeover(t.id)}
                        className="w-full inline-flex items-center justify-center px-4 py-2.5 mt-4 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm"
                      >
                        Request Takeover
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar: List booking for transfer */}
        {user && user.role === 'student' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-1.5">
                <ArrowRightLeft className="h-5 w-5 text-indigo-500" /> List My Booking
              </h2>

              {bookings.length === 0 ? (
                <p className="text-xs text-slate-500 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                  You don't have any confirmed bookings eligible for transfer. Only confirmed bookings can be listed.
                </p>
              ) : (
                <form onSubmit={handleListTransfer} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Select Booking</label>
                    <select
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={selectedBookingId}
                      onChange={e => setSelectedBookingId(e.target.value)}
                      required
                    >
                      <option value="">-- Choose Booking --</option>
                      {bookings.map(b => (
                        <option key={b.id} value={b.id}>
                          Booking #{b.id} (Property: {b.property_id})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Reason for Transfer</label>
                    <textarea
                      placeholder="Explain why you are transferring (e.g. Program completed, switching campus)"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 min-h-[100px]"
                      value={listReason}
                      onChange={e => setListReason(e.target.value)}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-sm"
                  >
                    Confirm Listing
                  </button>
                </form>
              )}
            </div>

            <div className="p-5 bg-amber-50 rounded-2xl border border-amber-100 flex gap-3 text-xs text-amber-800 leading-relaxed">
              <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0" />
              <div>
                <strong className="block font-bold mb-0.5">Transfer Auditing</strong>
                Once a transfer is initiated, other students can request to take over. The transfer is only finalized when the managing agent approves it.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoomTransfers;
