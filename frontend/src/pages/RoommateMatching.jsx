import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';
import { Users, UserPlus, Heart, Sparkles, Smile, Coffee, ShieldCheck, UserCheck } from 'lucide-react';

const RoommateMatching = () => {
  const { user } = useContext(AuthContext);
  const [matches, setMatches] = useState([]);
  const [groups, setGroups] = useState([]);
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [groupDetails, setGroupDetails] = useState(null);
  const [inviteUserId, setInviteUserId] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchRoommateData = async () => {
    try {
      const [matchesRes, groupsRes] = await Promise.all([
        api.get('/roommates/match'),
        api.get('/roommates/groups')
      ]);
      setMatches(matchesRes.data);
      setGroups(groupsRes.data);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Please complete/register student details first');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoommateData();
  }, []);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!newGroupName) return;
    try {
      const res = await api.post('/roommates/groups', { name: newGroupName });
      toast.success(`Group "${res.data.name}" created successfully!`);
      setNewGroupName('');
      fetchRoommateData();
    } catch (err) {
      toast.error('Failed to create roommate group');
    }
  };

  const handleViewGroup = async (groupId) => {
    try {
      const res = await api.get(`/roommates/groups/${groupId}`);
      setGroupDetails(res.data);
      setSelectedGroup(groupId);
    } catch (err) {
      toast.error('Failed to load group details');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!inviteUserId || !selectedGroup) return;
    try {
      await api.post(`/roommates/groups/${selectedGroup}/members`, { userId: parseInt(inviteUserId) });
      toast.success('Roommate added to group successfully!');
      setInviteUserId('');
      handleViewGroup(selectedGroup);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add member. Make sure they exist and are students.');
    }
  };

  const handleSendBuddyRequest = async (receiverId) => {
    try {
      await api.post('/buddies/request', { receiverId });
      toast.success('Buddy request sent successfully!');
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
        <h1 className="text-3xl font-bold text-slate-900">Roommate Matching Engine</h1>
        <p className="text-slate-500 mt-1">Discover compatible roommates and form co-living booking groups.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Roommate Matches */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-500" /> Compatible Profiles
            </h2>

            {matches.length === 0 ? (
              <p className="text-slate-500 text-sm">No roommate matches found. Ensure profiles are registered.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {matches.map((m, index) => {
                  const prof = m.profile;
                  return (
                    <div key={prof.id} className="p-5 bg-white rounded-xl border border-slate-100 hover:shadow-md transition-all flex flex-col justify-between hover-scale">
                      <div>
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-md font-bold text-slate-800">{prof.user?.name}</h3>
                            <p className="text-xs text-slate-400 capitalize">{prof.programOfStudy} • {prof.university}</p>
                          </div>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-600 border border-indigo-100">
                            {m.compatibility}% Match
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 mt-4 text-xs text-slate-500">
                          <div className="flex items-center gap-1">
                            < Smile className="h-3.5 w-3.5 text-slate-400" /> Cleanliness: {prof.cleanHabit}/10
                          </div>
                          <div className="flex items-center gap-1">
                            <Coffee className="h-3.5 w-3.5 text-slate-400" /> Sleep: {prof.sleepSchedule}
                          </div>
                          <div className="flex items-center gap-1">
                            <Heart className="h-3.5 w-3.5 text-slate-400" /> Guests: {prof.guestFrequency}
                          </div>
                          <div className="flex items-center gap-1 font-medium text-slate-700">
                            Budget: ₹{prof.budgetMax}/mo
                          </div>
                        </div>

                        {prof.bio && (
                          <p className="text-xs text-slate-500 italic mt-3 bg-slate-50 p-2 rounded-lg border border-slate-100">
                            "{prof.bio}"
                          </p>
                        )}
                      </div>

                      <div className="flex gap-2 mt-5">
                        <button
                          onClick={() => handleSendBuddyRequest(prof.userId)}
                          className="flex-1 inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                          <UserPlus className="h-3.5 w-3.5 mr-1" /> Buddy Up
                        </button>
                        <span className="text-slate-200">|</span>
                        <div className="text-[10px] text-slate-400 font-semibold flex items-center">
                          ID: {prof.userId}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Roommate Groups */}
        <div className="space-y-6">
          {/* Create Group */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Users className="h-5 w-5 text-indigo-500" /> Roommate Groups
            </h2>

            <form onSubmit={handleCreateGroup} className="space-y-3 mb-6">
              <input
                type="text"
                placeholder="Group Name (e.g. Flat 302 Squad)"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                value={newGroupName}
                onChange={e => setNewGroupName(e.target.value)}
                required
              />
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-sm"
              >
                Create Roommate Group
              </button>
            </form>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">My Groups</h3>
              {groups.length === 0 ? (
                <p className="text-xs text-slate-500 italic">You aren't in any co-living groups yet.</p>
              ) : (
                groups.map(g => (
                  <button
                    key={g.id}
                    onClick={() => handleViewGroup(g.id)}
                    className={`w-full text-left p-3 rounded-lg border text-sm font-medium transition-all flex justify-between items-center ${selectedGroup === g.id ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-slate-50 border-slate-100 hover:bg-slate-100 text-slate-700'}`}
                  >
                    <span>{g.name}</span>
                    <span className="text-xs text-slate-400 font-semibold">View Group</span>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Group Details / Invite Roommate */}
          {selectedGroup && groupDetails && (
            <div className="bg-white rounded-2xl border border-indigo-100 shadow-sm p-6">
              <h3 className="text-md font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-1.5">
                <UserCheck className="h-5 w-5 text-indigo-600" /> {groupDetails.name} Details
              </h3>

              <div className="my-4 space-y-2.5">
                <p className="text-xs text-slate-500">
                  <strong>Group Creator:</strong> {groupDetails.creator?.name}
                </p>
                <div>
                  <span className="text-xs font-bold text-slate-400 block mb-1">Members list:</span>
                  <div className="space-y-1">
                    {groupDetails.members?.map(m => (
                      <div key={m.userId} className="flex justify-between items-center text-xs p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="font-bold text-slate-700">{m.user?.name}</span>
                        <span className="text-[10px] text-slate-400">User ID: {m.userId}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {groupDetails.createdBy === user?.id && (
                <form onSubmit={handleAddMember} className="border-t border-slate-100 pt-4 space-y-2">
                  <span className="text-xs font-bold text-slate-400 block">Invite Roommate to Group</span>
                  <input
                    type="number"
                    placeholder="Enter Student User ID"
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    value={inviteUserId}
                    onChange={e => setInviteUserId(e.target.value)}
                    required
                  />
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    Add Member to Group
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoommateMatching;
