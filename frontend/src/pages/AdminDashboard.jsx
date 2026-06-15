import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Shield, DollarSign, Star, TrendingUp, HelpCircle, FileText, CheckCircle, Trash2, Calendar, ShieldCheck, Users, Activity } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [properties, setProperties] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, bookingsRes, propertiesRes, logsRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/bookings'),
        api.get('/properties'),
        api.get('/admin/audit-logs')
      ]);
      setStats(statsRes.data);
      setBookings(bookingsRes.data);
      setProperties(propertiesRes.data.properties || propertiesRes.data);
      setLogs(logsRes.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load admin dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleDeleteProperty = async (id) => {
    if (window.confirm('Are you sure you want to delete this property? This will also delete related bookings and reviews.')) {
      try {
        await api.delete(`/properties/${id}`);
        toast.success('Property successfully deleted!');
        fetchDashboardData(); // refresh all data
      } catch (e) {
        toast.error('Failed to delete property');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!stats) return <div className="text-center text-red-600 py-10 font-bold">Error loading stats.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Admin Portal</h1>
        <p className="text-slate-500 mt-1">Review system logs, verify booking statistics, and manage hosteling listings.</p>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Revenue</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-indigo-600">₹{stats.totalRevenue || 0}</span>
              <DollarSign className="h-5 w-5 text-indigo-500" />
            </div>
          </div>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Average Trust Score</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-slate-800">{Number(stats.avgTrustScore || 5).toFixed(2)}</span>
              <ShieldCheck className="h-5 w-5 text-indigo-500" />
            </div>
          </div>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Living Standards Avg</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-slate-800">{Number(stats.avgLivingScore || 5).toFixed(2)} / 10</span>
              <Star className="h-5 w-5 text-indigo-500" />
            </div>
          </div>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Bookings</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-slate-800">{stats.activeBookingsCount || 0}</span>
              <TrendingUp className="h-5 w-5 text-indigo-500" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Manage Properties & Bookings */}
        <div className="lg:col-span-2 space-y-8">
          {/* Properties Management */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Shield className="h-5 w-5 text-indigo-500" /> Manage Hostels & Rooms
            </h2>

            {properties.length === 0 ? (
              <p className="text-slate-500 text-sm">No properties listed in system.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-semibold">
                      <th className="px-4 py-3 text-left">Title</th>
                      <th className="px-4 py-3 text-left">City</th>
                      <th className="px-4 py-3 text-left">Status</th>
                      <th className="px-4 py-3 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {properties.map(p => (
                      <tr key={p.id}>
                        <td className="px-4 py-3.5 truncate max-w-[150px]">{p.title}</td>
                        <td className="px-4 py-3.5 capitalize">{p.city}</td>
                        <td className="px-4 py-3.5">
                          <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase ${p.status === 'available' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-50 text-slate-700'}`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <button
                            onClick={() => handleDeleteProperty(p.id)}
                            className="text-xs text-rose-600 hover:text-rose-700 flex items-center gap-0.5"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Bookings Tracker */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-indigo-500" /> System Bookings Logs
            </h2>

            {bookings.length === 0 ? (
              <p className="text-slate-500 text-sm">No bookings recorded.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-semibold">
                      <th className="px-4 py-3 text-left">Booking ID</th>
                      <th className="px-4 py-3 text-left">Property Title</th>
                      <th className="px-4 py-3 text-left">Status</th>
                      <th className="px-4 py-3 text-left">Timeline Dates</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {bookings.map(b => (
                      <tr key={b.id}>
                        <td className="px-4 py-3.5">#{b.id}</td>
                        <td className="px-4 py-3.5 truncate max-w-[150px]">{b.property?.title || `Room #${b.propertyId}`}</td>
                        <td className="px-4 py-3.5">
                          <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase ${b.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-500">
                          {new Date(b.startDate).toLocaleDateString()} to {new Date(b.endDate).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Audit Logs Timeline */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col h-fit">
          <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Activity className="h-5 w-5 text-indigo-500" /> Audit Activity Log
          </h2>

          {logs.length === 0 ? (
            <p className="text-xs text-slate-500">No activity logs recorded.</p>
          ) : (
            <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-1">
              {logs.map(log => (
                <div key={log.id} className="text-xs space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-indigo-600 uppercase tracking-wide text-[9px] bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">
                      {log.action}
                    </span>
                    <span className="text-[9px] text-slate-400 font-semibold">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-slate-700 font-medium leading-relaxed mt-1">"{log.details}"</p>
                  <p className="text-[9px] text-slate-400 font-medium">User: {log.user?.name || 'System'} ({log.user?.email || 'N/A'})</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
