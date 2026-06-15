import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { HelpCircle, FileText, CheckCircle, Wrench, ShieldAlert, Sparkles, Plus, Clock } from 'lucide-react';

const Complaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [activeTab, setActiveTab] = useState('complaint'); // 'complaint' or 'maintenance'
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [complaintCategory, setComplaintCategory] = useState('facility');
  const [complaintDesc, setComplaintDesc] = useState('');

  const [maintType, setMaintType] = useState('plumbing');
  const [maintDesc, setMaintDesc] = useState('');

  const fetchComplaintsData = async () => {
    try {
      const [compRes, maintRes, bookingsRes] = await Promise.all([
        api.get('/complaints'),
        api.get('/maintenance'),
        api.get('/bookings/my')
      ]);
      setComplaints(compRes.data);
      setMaintenance(maintRes.data);
      // Only confirmed bookings can raise complaints/maintenance
      const confirmed = bookingsRes.data.filter(b => b.status === 'confirmed');
      setBookings(confirmed);
      if (confirmed.length > 0) {
        setSelectedBookingId(confirmed[0].id.toString());
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load complaints and repairs data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaintsData();
  }, []);

  const handleRaiseComplaint = async (e) => {
    e.preventDefault();
    if (!selectedBookingId || !complaintDesc) {
      toast.error('Please select a booking and describe the issue');
      return;
    }
    const booking = bookings.find(b => b.id === parseInt(selectedBookingId));
    if (!booking) return;

    try {
      await api.post('/complaints', {
        property_id: booking.property_id,
        category: complaintCategory,
        description: complaintDesc
      });
      toast.success('Complaint logged successfully. We will alert management.');
      setComplaintDesc('');
      fetchComplaintsData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to raise complaint');
    }
  };

  const handleRaiseMaintenance = async (e) => {
    e.preventDefault();
    if (!selectedBookingId || !maintDesc) {
      toast.error('Please select a booking and describe the repair issue');
      return;
    }
    const booking = bookings.find(b => b.id === parseInt(selectedBookingId));
    if (!booking) return;

    try {
      await api.post('/maintenance', {
        booking_id: booking.id,
        property_id: booking.property_id,
        issue_type: maintType,
        description: maintDesc
      });
      toast.success('Maintenance ticket logged. Agent will coordinate a visit.');
      setMaintDesc('');
      fetchComplaintsData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to raise maintenance request');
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
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Support & Maintenance Portal</h1>
        <p className="text-slate-500 mt-1">Log official property complaints or schedule general maintenance repairs for your room.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Tickets List */}
        <div className="lg:col-span-2 space-y-8">
          {/* Complaints Table */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-red-500" /> Logged Complaints
            </h2>

            {complaints.length === 0 ? (
              <p className="text-slate-500 text-sm">No complaints logged yet.</p>
            ) : (
              <div className="space-y-4">
                {complaints.map(c => (
                  <div key={c.id} className="p-4 bg-slate-50 border border-slate-100 rounded-xl flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-indigo-600 uppercase tracking-wide bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                          {c.category}
                        </span>
                        <span className="text-[10px] text-slate-400 font-semibold">
                          Logged: {new Date(c.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 mt-3 font-medium">"{c.description}"</p>
                      <p className="text-xs text-slate-400 mt-1">Property: Room #{c.propertyId}</p>
                    </div>

                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${c.status === 'resolved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'}`}>
                      {c.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Maintenance Table */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Wrench className="h-5 w-5 text-indigo-500" /> Maintenance Logs
            </h2>

            {maintenance.length === 0 ? (
              <p className="text-slate-500 text-sm">No maintenance requests scheduled yet.</p>
            ) : (
              <div className="space-y-4">
                {maintenance.map(m => (
                  <div key={m.id} className="p-4 bg-slate-50 border border-slate-100 rounded-xl flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-indigo-600 uppercase tracking-wide bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                          {m.issueType}
                        </span>
                        <span className="text-[10px] text-slate-400 font-semibold">
                          Logged: {new Date(m.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 mt-3 font-medium">"{m.description}"</p>
                      <p className="text-xs text-slate-500 mt-2">
                        {m.visitDate ? `Scheduled Visit: ${new Date(m.visitDate).toLocaleDateString()}` : 'Visit Date: Coordination Pending'}
                      </p>
                    </div>

                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${m.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : m.status === 'pending' ? 'bg-amber-50 text-amber-700 border border-amber-100' : 'bg-indigo-50 text-indigo-700 border border-indigo-100'}`}>
                      {m.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Raise ticket form */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-slate-100">
              <button
                onClick={() => setActiveTab('complaint')}
                className={`flex-1 text-center py-3.5 text-sm font-bold border-b-2 transition-all ${activeTab === 'complaint' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700 bg-slate-50/50'}`}
              >
                Log Complaint
              </button>
              <button
                onClick={() => setActiveTab('maintenance')}
                className={`flex-1 text-center py-3.5 text-sm font-bold border-b-2 transition-all ${activeTab === 'maintenance' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700 bg-slate-50/50'}`}
              >
                Request Repair
              </button>
            </div>

            <div className="p-6">
              {bookings.length === 0 ? (
                <p className="text-xs text-slate-500 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                  You must have an active confirmed booking to log complaints or maintenance tickets.
                </p>
              ) : activeTab === 'complaint' ? (
                /* Complaint Form */
                <form onSubmit={handleRaiseComplaint} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Select Booking Property</label>
                    <select
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={selectedBookingId}
                      onChange={e => setSelectedBookingId(e.target.value)}
                      required
                    >
                      {bookings.map(b => (
                        <option key={b.id} value={b.id}>Room #{b.property_id} (Booking: #{b.id})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Complaint Category</label>
                    <select
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={complaintCategory}
                      onChange={e => setComplaintCategory(e.target.value)}
                      required
                    >
                      <option value="facility">Facility & Utilities</option>
                      <option value="food">Hostel Food / Mess</option>
                      <option value="roommate">Roommate Conflict</option>
                      <option value="noise">Noise / Disturbance</option>
                      <option value="other">Other issue</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Detailed Description</label>
                    <textarea
                      placeholder="Please details the exact problem..."
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 min-h-[120px]"
                      value={complaintDesc}
                      onChange={e => setComplaintDesc(e.target.value)}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-sm"
                  >
                    File Complaint
                  </button>
                </form>
              ) : (
                /* Maintenance Form */
                <form onSubmit={handleRaiseMaintenance} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Select Booking Property</label>
                    <select
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={selectedBookingId}
                      onChange={e => setSelectedBookingId(e.target.value)}
                      required
                    >
                      {bookings.map(b => (
                        <option key={b.id} value={b.id}>Room #{b.property_id} (Booking: #{b.id})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Repair Issue Type</label>
                    <select
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      value={maintType}
                      onChange={e => setMaintType(e.target.value)}
                      required
                    >
                      <option value="plumbing">Plumbing / Leakage</option>
                      <option value="electrical">Electrical / Fan / Light</option>
                      <option value="appliance">Appliance / Geyser / AC</option>
                      <option value="furniture">Furniture / Bed repair</option>
                      <option value="carpentry">Doors / Locks repair</option>
                      <option value="wifi">WiFi / Connectivity router</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">Repair Details & Instructions</label>
                    <textarea
                      placeholder="Please specify issue location, symptom, or any timing preferences for technician..."
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 min-h-[120px]"
                      value={maintDesc}
                      onChange={e => setMaintDesc(e.target.value)}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                  >
                    Request Repairs
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Complaints;
