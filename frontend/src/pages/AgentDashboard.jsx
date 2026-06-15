import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Home, Plus, Calendar, ShieldCheck, Wrench, Users, ArrowRightLeft, DollarSign, Clock } from 'lucide-react';

const AgentDashboard = () => {
  const [properties, setProperties] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [visits, setVisits] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProperties = async () => {
    try {
      const res = await api.get('/properties/agent/me');
      setProperties(res.data);
    } catch (e) {
      toast.error('Failed to load agent properties');
    }
  };

  const fetchPendingRequests = async () => {
    try {
      const res = await api.get('/transfers/requests/pending');
      setPendingRequests(res.data);
    } catch (e) {
      toast.error('Failed to load transfer requests');
    }
  };

  const fetchVisitsAndMaintenance = async () => {
    try {
      const [visitsRes, maintRes] = await Promise.all([
        api.get('/visits'),
        api.get('/maintenance')
      ]);
      setVisits(visitsRes.data);
      setMaintenance(maintRes.data);
    } catch (e) {
      toast.error('Failed to load scheduling visits or maintenance request logs');
    }
  };

  const loadDashboard = async () => {
    setLoading(true);
    await Promise.all([fetchProperties(), fetchPendingRequests(), fetchVisitsAndMaintenance()]);
    setLoading(false);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleDeleteProperty = async (id) => {
    if (window.confirm('Are you sure you want to delete this property?')) {
      try {
        await api.delete(`/properties/${id}`);
        toast.success('Property deleted');
        fetchProperties(); // refresh list
      } catch (e) {
        toast.error('Failed to delete property');
      }
    }
  };

  const handleApproveTransfer = async (requestId) => {
    if (window.confirm('Confirm and approve this room transfer takeover?')) {
      try {
        await api.post('/transfers/approve', { request_id: requestId });
        toast.success('Transfer approved successfully!');
        fetchPendingRequests();
      } catch (e) {
        toast.error(e.response?.data?.message || 'Failed to approve transfer');
      }
    }
  };

  const handleUpdateVisitStatus = async (visitId, status) => {
    try {
      await api.put(`/visits/${visitId}/status`, { status });
      toast.success(`Visit marked as ${status}`);
      fetchVisitsAndMaintenance();
    } catch (e) {
      toast.error('Failed to update visit status');
    }
  };

  const handleResolveMaintenance = async (maintId) => {
    try {
      await api.put(`/maintenance/${maintId}/status`, { status: 'completed' });
      toast.success('Maintenance repair completed!');
      fetchVisitsAndMaintenance();
    } catch (e) {
      toast.error('Failed to resolve maintenance ticket');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  // Compute stats
  const totalListed = properties.length;
  const bookedCount = properties.filter(p => p.status === 'booked').length;
  const occupancyRate = totalListed > 0 ? Math.round((bookedCount / totalListed) * 100) : 0;
  const totalActiveVisits = visits.filter(v => v.status === 'scheduled').length;
  const totalActiveMaint = maintenance.filter(m => m.status === 'pending' || m.status === 'in_progress').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Agent Portal</h1>
          <p className="text-slate-500 mt-1">Manage listings, occupant requests, and scheduled property tours.</p>
        </div>
        <Link to="/agent/add-property" className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
          <Plus className="h-4 w-4 mr-2" /> Add New Property
        </Link>
      </div>

      {/* Stats Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Occupancy Rate</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-indigo-600">{occupancyRate}%</span>
              <span className="text-xs text-slate-400 font-semibold">{bookedCount} of {totalListed} booked</span>
            </div>
          </div>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Property Tours</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-slate-800">{totalActiveVisits}</span>
              <Calendar className="h-5 w-5 text-indigo-500" />
            </div>
          </div>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Repair Tickets</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-slate-800">{totalActiveMaint}</span>
              <Wrench className="h-5 w-5 text-indigo-500" />
            </div>
          </div>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pending Swaps</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-extrabold text-slate-800">{pendingRequests.length}</span>
              <ArrowRightLeft className="h-5 w-5 text-indigo-500" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Properties and Swaps */}
        <div className="lg:col-span-2 space-y-8">
          {/* Properties List */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Home className="h-5 w-5 text-indigo-500" /> My Room Listings
            </h2>

            {properties.length === 0 ? (
              <p className="text-slate-500 text-sm">No properties listed yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-semibold">
                      <th className="px-4 py-3 text-left">Room Title</th>
                      <th className="px-4 py-3 text-left">City</th>
                      <th className="px-4 py-3 text-left">Price</th>
                      <th className="px-4 py-3 text-left">Status</th>
                      <th className="px-4 py-3 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {properties.map(p => (
                      <tr key={p.id}>
                        <td className="px-4 py-3.5">{p.title}</td>
                        <td className="px-4 py-3.5 capitalize">{p.city}</td>
                        <td className="px-4 py-3.5">₹{parseFloat(p.price)}</td>
                        <td className="px-4 py-3.5">
                          <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase ${p.status === 'available' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-slate-50 text-slate-700 border border-slate-100'} border`}>
                            {p.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 flex gap-2">
                          <Link to={`/agent/edit-property/${p.id}`} className="text-xs text-indigo-600 hover:text-indigo-700">Edit</Link>
                          <button onClick={() => handleDeleteProperty(p.id)} className="text-xs text-red-600 hover:text-red-700">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pending Transfer Swaps */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <ArrowRightLeft className="h-5 w-5 text-indigo-500" /> Pending Swaps Approval
            </h2>

            {pendingRequests.length === 0 ? (
              <p className="text-slate-500 text-sm">No transfer swaps waiting for approval.</p>
            ) : (
              <div className="space-y-4">
                {pendingRequests.map(req => (
                  <div key={req.id} className="p-4 bg-slate-50 border border-slate-100 rounded-xl flex justify-between items-center flex-wrap gap-4">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">{req.property_title}</h4>
                      <p className="text-xs text-slate-400 mt-1">
                        Current: {req.original_tenant} ➔ Requester: {req.requester_name} ({req.requester_email})
                      </p>
                      <p className="text-xs text-slate-500 mt-2 bg-white p-2 rounded border border-slate-100">
                        Reason: "{req.transfer_reason}"
                      </p>
                    </div>
                    <button
                      onClick={() => handleApproveTransfer(req.id)}
                      className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                    >
                      Approve Swap
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Tour visits and Maintenance */}
        <div className="space-y-8">
          {/* Scheduled Visits */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-indigo-500" /> Visit Bookings
            </h2>

            {visits.length === 0 ? (
              <p className="text-xs text-slate-500">No tour visits registered.</p>
            ) : (
              <div className="space-y-4">
                {visits.map(v => (
                  <div key={v.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-2">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold text-slate-800">Visit Room #{v.propertyId}</h4>
                      <span className={`inline-flex px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${v.status === 'scheduled' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                        {v.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400">Date: {new Date(v.visitDate).toLocaleDateString()} at {v.visitTime}</p>
                    {v.status === 'scheduled' && (
                      <div className="flex gap-2 pt-1">
                        <button
                          onClick={() => handleUpdateVisitStatus(v.id, 'completed')}
                          className="px-2 py-1 text-[9px] font-bold text-emerald-600 bg-emerald-50 rounded hover:bg-emerald-100 border border-emerald-100"
                        >
                          Mark Done
                        </button>
                        <button
                          onClick={() => handleUpdateVisitStatus(v.id, 'cancelled')}
                          className="px-2 py-1 text-[9px] font-bold text-red-600 bg-red-50 rounded hover:bg-red-100 border border-red-100"
                        >
                          Cancel Visit
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Maintenance Repair tickets */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Wrench className="h-5 w-5 text-indigo-500" /> Maintenance Logs
            </h2>

            {maintenance.length === 0 ? (
              <p className="text-xs text-slate-500">No repair tickets logged.</p>
            ) : (
              <div className="space-y-4">
                {maintenance.map(m => (
                  <div key={m.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-2">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold text-slate-800 capitalize">{m.issueType} Log</h4>
                      <span className={`inline-flex px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${m.status === 'completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                        {m.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-600">"{m.description}"</p>
                    {m.status !== 'completed' && (
                      <button
                        onClick={() => handleResolveMaintenance(m.id)}
                        className="w-full text-center px-2 py-1 text-[9px] font-bold text-white bg-indigo-600 rounded hover:bg-indigo-700 mt-1"
                      >
                        Mark Completed
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentDashboard;
