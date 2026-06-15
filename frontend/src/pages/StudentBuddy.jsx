import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';
import { UserPlus, Sparkles, Smile, MessageSquare, ShieldCheck, Mail, BookOpen, Compass } from 'lucide-react';

const StudentBuddy = () => {
  const { user } = useContext(AuthContext);
  const [buddies, setBuddies] = useState([]);
  const [pending, setPending] = useState([]);
  const [directory, setDirectory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBuddyData = async () => {
    try {
      const [buddiesRes, pendingRes, directoryRes] = await Promise.all([
        api.get('/buddies'),
        api.get('/buddies/pending'),
        api.get('/roommates/match') // Discover other students
      ]);
      setBuddies(buddiesRes.data);
      setPending(pendingRes.data);
      setDirectory(directoryRes.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load Student Buddy data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBuddyData();
  }, []);

  const handleAcceptRequest = async (requestId) => {
    try {
      await api.put('/buddies/accept', { requestId });
      toast.success('Buddy request accepted!');
      fetchBuddyData();
    } catch (err) {
      toast.error('Failed to accept buddy request');
    }
  };

  const handleConnectBuddy = async (receiverId) => {
    try {
      await api.post('/buddies/request', { receiverId });
      toast.success('Connection request sent to student buddy!');
      fetchBuddyData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send buddy request');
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
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Student Buddy Connect</h1>
        <p className="text-slate-500 mt-1">Connect with senior students and peers in your program or campus area for guidance.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Buddies & Pending Invites */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Buddies */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Smile className="h-5 w-5 text-indigo-500" /> My Connected Buddies
            </h2>

            {buddies.length === 0 ? (
              <p className="text-slate-500 text-sm">You haven't connected with any student buddies yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {buddies.map(b => (
                  <div key={b.id} className="p-4 bg-slate-50 border border-slate-100 rounded-xl flex gap-3 items-start">
                    <div className="h-10 w-10 rounded-full bg-indigo-100 text-indigo-600 font-bold flex items-center justify-center text-sm shrink-0">
                      {b.name[0]}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">{b.name}</h4>
                      <p className="text-xs text-slate-400 capitalize">{b.studentProfile?.programOfStudy || 'General'} • {b.studentProfile?.university || 'State University'}</p>
                      
                      <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> {b.email}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Directory Panel */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Compass className="h-5 w-5 text-indigo-500" /> Student Buddy Directory
            </h2>

            {directory.length === 0 ? (
              <p className="text-slate-500 text-sm">No potential buddies found in the directory.</p>
            ) : (
              <div className="space-y-4">
                {directory.map(item => {
                  const s = item.profile;
                  // Check if they are already a buddy or in pending list
                  const isBuddy = buddies.find(b => b.id === s.userId);
                  if (isBuddy) return null;

                  return (
                    <div key={s.id} className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 rounded-xl border border-slate-100 gap-4">
                      <div className="flex gap-3 items-start">
                        <div className="h-10 w-10 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center text-sm shrink-0">
                          {s.user?.name?.[0] || 'S'}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-800">{s.user?.name}</h4>
                          <p className="text-xs text-slate-500 font-semibold">{s.programOfStudy} at {s.university}</p>
                          {s.bio && <p className="text-xs text-slate-400 mt-1 italic">"{s.bio}"</p>}
                        </div>
                      </div>
                      <button
                        onClick={() => handleConnectBuddy(s.userId)}
                        className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                      >
                        <UserPlus className="h-3.5 w-3.5 mr-1" /> Connect
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Inbound Buddy Requests */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-1.5">
              <Sparkles className="h-5 w-5 text-indigo-500" /> Connection Requests
            </h2>

            {pending.length === 0 ? (
              <p className="text-xs text-slate-500 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                No pending buddy requests received.
              </p>
            ) : (
              <div className="space-y-4">
                {pending.map(p => (
                  <div key={p.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex flex-col justify-between gap-3">
                    <div className="flex gap-2.5 items-start">
                      <div className="h-8 w-8 rounded-full bg-indigo-100 text-indigo-600 font-bold flex items-center justify-center text-xs shrink-0">
                        {p.sender?.name?.[0]}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-800">{p.sender?.name}</h4>
                        <p className="text-[10px] text-slate-400 font-semibold">{p.sender?.studentProfile?.programOfStudy} at {p.sender?.studentProfile?.university}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleAcceptRequest(p.id)}
                      className="w-full inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      Accept Connection
                    </button>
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

export default StudentBuddy;
