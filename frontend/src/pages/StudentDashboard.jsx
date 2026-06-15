import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';
import { LayoutGrid, Calendar, FileText, ArrowRightLeft, DollarSign, Bell, UserPlus, Compass, ArrowUpRight, ArrowDownRight, Clock } from 'lucide-react';

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const [activeBooking, setActiveBooking] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [expenseSummary, setExpenseSummary] = useState(null);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      // Fetch user profile and timeline
      const [bookingsRes, timelineRes, expenseRes, visitsRes] = await Promise.all([
        api.get('/bookings/my'),
        api.get('/notifications/timeline'),
        api.get('/expenses/summary'),
        api.get('/visits')
      ]);

      // Find active or pending booking
      const active = bookingsRes.data.find(b => b.status === 'confirmed' || b.status === 'pending');
      setActiveBooking(active);
      setTimeline(timelineRes.data);
      setExpenseSummary(expenseRes.data);
      setVisits(visitsRes.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome back, {user?.name}!</h1>
          <p className="text-slate-500 mt-1">Manage your housing lifecycle, expenses, and roommate connections.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/properties" className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
            <Compass className="h-4 w-4 mr-2" /> Find Accommodations
          </Link>
          <Link to="/roommates" className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-sm">
            <UserPlus className="h-4 w-4 mr-2" /> Match Roommates
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {/* Active Booking status */}
        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Housing Status</span>
            <h3 className="text-xl font-bold text-slate-800 mt-2">
              {activeBooking ? (
                <span className="capitalize">{activeBooking.status} Booking</span>
              ) : (
                'No Active Booking'
              )}
            </h3>
          </div>
          <div className="mt-4 flex items-center justify-between text-sm">
            {activeBooking ? (
              <Link to="/my-bookings" className="text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-0.5">
                View Details <Compass className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <Link to="/properties" className="text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-0.5">
                Browse Rooms <Compass className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Expenses splitting - You owe */}
        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">You Owe Roommates</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-red-600">₹{expenseSummary?.totalOwed || 0}</span>
              <ArrowUpRight className="h-5 w-5 text-red-500" />
            </div>
          </div>
          <div className="mt-4 text-sm">
            <Link to="/expenses" className="text-indigo-600 hover:text-indigo-700 font-semibold">
              Settle Balances
            </Link>
          </div>
        </div>

        {/* Expenses splitting - You are owed */}
        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">You Are Owed</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-emerald-600">₹{expenseSummary?.totalOwedToUser || 0}</span>
              <ArrowDownRight className="h-5 w-5 text-emerald-500" />
            </div>
          </div>
          <div className="mt-4 text-sm">
            <Link to="/expenses" className="text-indigo-600 hover:text-indigo-700 font-semibold font-medium">
              View Splits Ledger
            </Link>
          </div>
        </div>

        {/* Scheduled visits */}
        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Property Tours</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-slate-800">{visits.filter(v => v.status === 'scheduled').length}</span>
              <Calendar className="h-5 w-5 text-indigo-500" />
            </div>
          </div>
          <div className="mt-4 text-sm text-slate-500 capitalize">
            Scheduled visit logs
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Booking Card & Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-800">Active Accommodation</h2>
              {activeBooking && (
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${activeBooking.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'}`}>
                  {activeBooking.status}
                </span>
              )}
            </div>

            <div className="p-6">
              {activeBooking ? (
                <div>
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">Room #{activeBooking.property_id} Details</h3>
                      <p className="text-sm text-slate-500 mt-1">Rent: ₹{activeBooking.price || activeBooking.property?.price || 'Negotiated'} / month</p>
                    </div>
                    <div className="flex gap-2">
                      <Link to="/complaints" className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-100">
                        <FileText className="h-3.5 w-3.5 mr-1" /> Log Maintenance
                      </Link>
                      <Link to="/transfers" className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-amber-600 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors border border-amber-100">
                        <ArrowRightLeft className="h-3.5 w-3.5 mr-1" /> Transfer Room
                      </Link>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <div>
                      <span className="text-xs font-medium text-slate-400 block">Check-in</span>
                      <span className="text-sm font-semibold text-slate-700 mt-1 block">{new Date(activeBooking.start_date).toLocaleDateString()}</span>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-400 block">Checkout</span>
                      <span className="text-sm font-semibold text-slate-700 mt-1 block">{new Date(activeBooking.end_date).toLocaleDateString()}</span>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-400 block">Property Code</span>
                      <span className="text-sm font-semibold text-slate-700 mt-1 block">SP-{activeBooking.property_id}</span>
                    </div>
                    <div>
                      <span className="text-xs font-medium text-slate-400 block">Created At</span>
                      <span className="text-sm font-semibold text-slate-700 mt-1 block">{new Date(activeBooking.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-10">
                  <p className="text-slate-500 font-medium">You don't have an active or pending room booking.</p>
                  <Link to="/properties" className="inline-flex items-center justify-center px-5 py-2.5 mt-5 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm">
                    Discover Hostels
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Visits List */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Tour Visits Log</h2>
            {visits.length === 0 ? (
              <p className="text-slate-500 text-sm">No scheduled visits logged yet.</p>
            ) : (
              <div className="space-y-4">
                {visits.map(v => (
                  <div key={v.id} className="flex justify-between items-center p-3 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-indigo-50 rounded-lg text-indigo-600">
                        <Calendar className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">Visit Property #{v.propertyId}</h4>
                        <p className="text-xs text-slate-500">{new Date(v.visitDate).toLocaleDateString()} at {v.visitTime}</p>
                      </div>
                    </div>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${v.status === 'scheduled' ? 'bg-blue-50 text-blue-700 border border-blue-100' : v.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'}`}>
                      {v.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Housing Timeline Events Ledger */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col">
          <h2 className="text-lg font-bold text-slate-800 mb-6">Housing Timeline</h2>
          {timeline.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm">
              <Clock className="h-8 w-8 mx-auto mb-2 text-slate-300" />
              Your housing timeline ledger is empty.
            </div>
          ) : (
            <div className="relative border-l border-slate-200 ml-4 pl-6 space-y-6 flex-1">
              {timeline.map((event, index) => (
                <div key={event.id} className="relative">
                  {/* Bullet */}
                  <span className="absolute -left-[31px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 ring-4 ring-indigo-50"></span>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">{event.title}</h4>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{event.description}</p>
                    <span className="text-[10px] text-slate-400 mt-2 block font-medium">
                      {new Date(event.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
