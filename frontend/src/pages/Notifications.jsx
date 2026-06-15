import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Bell, ShieldAlert, CheckSquare, Sparkles, BookOpen, Clock } from 'lucide-react';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      fetchNotifications(); // Refresh list
    } catch (err) {
      toast.error('Failed to update notification');
    }
  };

  const handleMarkAllRead = async () => {
    const unread = notifications.filter(n => !n.isRead);
    if (unread.length === 0) return;
    try {
      await Promise.all(unread.map(n => api.put(`/notifications/${n.id}/read`)));
      toast.success('All notifications marked as read!');
      fetchNotifications();
    } catch (err) {
      toast.error('Error settling notifications read status');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  // Filter announcements vs normal notifications
  const announcements = notifications.filter(n => n.title?.includes('[ANNOUNCEMENT]') || n.message?.startsWith('[ANNOUNCEMENT]'));
  const alerts = notifications.filter(n => !n.title?.includes('[ANNOUNCEMENT]') && !n.message?.startsWith('[ANNOUNCEMENT]'));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Notifications Hub</h1>
          <p className="text-slate-500 mt-1">Review co-living alerts, buddy requests, roommate logs, and announcements.</p>
        </div>
        {notifications.filter(n => !n.isRead).length > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-lg hover:bg-indigo-100 transition-colors shadow-sm"
          >
            <CheckSquare className="h-4 w-4 mr-2" /> Mark All as Read
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Alerts & In-app Logs */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Bell className="h-5 w-5 text-indigo-500" /> Notifications Feed
            </h2>

            {alerts.length === 0 ? (
              <p className="text-slate-500 text-sm py-4">No recent activity logs.</p>
            ) : (
              <div className="space-y-4">
                {alerts.map(n => (
                  <div
                    key={n.id}
                    className={`p-4 rounded-xl border flex justify-between items-start gap-4 transition-all ${!n.isRead ? 'bg-indigo-50/20 border-indigo-100/50' : 'bg-slate-50 border-slate-100'}`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full ${!n.isRead ? 'bg-indigo-600' : 'bg-slate-300'}`}></span>
                        <h4 className="text-sm font-bold text-slate-800">{n.title}</h4>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed pl-4.5">{n.message}</p>
                      <span className="text-[10px] text-slate-400 block font-semibold pl-4.5">
                        {new Date(n.createdAt).toLocaleString()}
                      </span>
                    </div>

                    {!n.isRead && (
                      <button
                        onClick={() => handleMarkAsRead(n.id)}
                        className="text-xs text-indigo-600 hover:text-indigo-700 font-bold shrink-0"
                      >
                        Mark Read
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Announcements wall */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-1.5">
              <Sparkles className="h-5 w-5 text-indigo-500" /> Important Announcements
            </h2>

            {announcements.length === 0 ? (
              <p className="text-xs text-slate-500 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                No system announcements posted currently.
              </p>
            ) : (
              <div className="space-y-4">
                {announcements.map(ann => (
                  <div key={ann.id} className="p-4 bg-amber-50/40 border border-amber-100 rounded-xl space-y-2">
                    <div className="flex items-center gap-1 text-amber-800">
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      <h4 className="text-xs font-bold capitalize">
                        {ann.title?.replace('[ANNOUNCEMENT]', '').trim() || 'Announcement'}
                      </h4>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {ann.message?.replace('[ANNOUNCEMENT]', '').trim()}
                    </p>
                    <span className="text-[9px] text-slate-400 block font-medium">
                      {new Date(ann.createdAt).toLocaleDateString()}
                    </span>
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

export default Notifications;
