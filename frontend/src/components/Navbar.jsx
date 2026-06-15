import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Compass, User, LogOut, LayoutGrid, Award, Bell, Shield, Users, ArrowRightLeft, ShoppingBag, BookOpen, FileText, DollarSign, Wrench } from 'lucide-react';
import api from '../services/api';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 10000); // refresh every 10s
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      const unread = res.data.filter(n => !n.isRead).length;
      setUnreadCount(unread);
    } catch (err) {
      // ignore silently
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 glass bg-white/75 border-b border-slate-200/50 shadow-sm backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <span className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-md">S</span>
              <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">StaySphere</span>
            </Link>

            {/* Left Nav links */}
            <div className="hidden md:flex ml-10 space-x-6">
              <Link to="/properties" className="text-slate-600 hover:text-indigo-600 flex items-center gap-1 font-medium text-xs transition-colors">
                <Compass className="h-3.5 w-3.5" /> Properties
              </Link>
              <Link to="/transfers" className="text-slate-600 hover:text-indigo-600 flex items-center gap-1 font-medium text-xs transition-colors">
                <ArrowRightLeft className="h-3.5 w-3.5" /> Room Swaps
              </Link>
              <Link to="/marketplace" className="text-slate-600 hover:text-indigo-600 flex items-center gap-1 font-medium text-xs transition-colors">
                <ShoppingBag className="h-3.5 w-3.5" /> Essentials
              </Link>
              {user?.role === 'student' && (
                <>
                  <Link to="/roommates" className="text-slate-600 hover:text-indigo-600 flex items-center gap-1 font-medium text-xs transition-colors">
                    <Users className="h-3.5 w-3.5" /> Roommates
                  </Link>
                  <Link to="/buddy" className="text-slate-600 hover:text-indigo-600 flex items-center gap-1 font-medium text-xs transition-colors">
                    <BookOpen className="h-3.5 w-3.5" /> Buddy Connect
                  </Link>
                  <Link to="/expenses" className="text-slate-600 hover:text-indigo-600 flex items-center gap-1 font-medium text-xs transition-colors">
                    <DollarSign className="h-3.5 w-3.5" /> Expenses
                  </Link>
                  <Link to="/complaints" className="text-slate-600 hover:text-indigo-600 flex items-center gap-1 font-medium text-xs transition-colors">
                    <FileText className="h-3.5 w-3.5" /> Complaints & Repairs
                  </Link>
                  <Link to="/favorites" className="text-slate-600 hover:text-indigo-600 flex items-center gap-1 font-medium text-xs transition-colors">
                    <Award className="h-3.5 w-3.5" /> Compare Board
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                <Link to="/notifications" className="relative p-2 text-slate-500 hover:text-indigo-600 rounded-full hover:bg-slate-100 transition-colors">
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 h-4 w-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-bold">
                      {unreadCount}
                    </span>
                  )}
                </Link>

                {user.role === 'student' && (
                  <Link to="/student/dashboard" className="text-slate-700 hover:text-indigo-600 flex items-center gap-1 font-semibold text-xs px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors">
                    <LayoutGrid className="h-3.5 w-3.5" /> Dashboard
                  </Link>
                )}
                {user.role === 'agent' && (
                  <Link to="/agent/dashboard" className="text-slate-700 hover:text-indigo-600 flex items-center gap-1 font-semibold text-xs px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors">
                    <LayoutGrid className="h-3.5 w-3.5" /> Agent Portal
                  </Link>
                )}
                {user.role === 'admin' && (
                  <Link to="/admin/dashboard" className="text-slate-700 hover:text-indigo-600 flex items-center gap-1 font-semibold text-xs px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors">
                    <Shield className="h-3.5 w-3.5" /> Admin Panel
                  </Link>
                )}

                <div className="h-6 w-px bg-slate-200"></div>

                <div className="flex items-center space-x-3">
                  <div className="flex flex-col text-right">
                    <span className="text-xs font-semibold text-slate-800">{user.name}</span>
                    <span className="text-[10px] text-slate-500 capitalize">{user.role}</span>
                  </div>
                  <button onClick={handleLogout} className="p-2 text-slate-500 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors" title="Logout">
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link to="/login" className="text-xs font-medium text-slate-700 hover:text-indigo-600 transition-colors">Login</Link>
                <Link to="/register" className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg hover:from-indigo-700 hover:to-purple-700 hover:shadow-md transition-all">
                  Register
                </Link>
              </div>
            )}
          </div>

          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="p-2 rounded-md text-slate-600 hover:text-indigo-600 hover:bg-slate-100 transition-all">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden border-t border-slate-200/50 bg-white/95 px-4 py-3 space-y-2 text-sm">
          <Link to="/properties" className="block px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100">Properties</Link>
          <Link to="/transfers" className="block px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100">Room Swaps</Link>
          <Link to="/marketplace" className="block px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100">Essentials</Link>
          {user && (
            <>
              {user.role === 'student' && (
                <>
                  <Link to="/roommates" className="block px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100">Roommates</Link>
                  <Link to="/buddy" className="block px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100">Buddy Connect</Link>
                  <Link to="/expenses" className="block px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100">Expenses</Link>
                  <Link to="/complaints" className="block px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100">Complaints & Repairs</Link>
                  <Link to="/favorites" className="block px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100">Compare Board</Link>
                  <Link to="/student/dashboard" className="block px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100 font-bold">Dashboard</Link>
                </>
              )}
              {user.role === 'agent' && (
                <>
                  <Link to="/agent/dashboard" className="block px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100 font-bold">Agent Portal</Link>
                </>
              )}
              {user.role === 'admin' && (
                <>
                  <Link to="/admin/dashboard" className="block px-3 py-2 rounded-md text-slate-700 hover:bg-slate-100 font-bold">Admin Panel</Link>
                </>
              )}
              <div className="border-t border-slate-200/50 my-2 pt-2"></div>
              <div className="flex items-center justify-between px-3 py-2">
                <div>
                  <div className="text-xs font-semibold text-slate-800">{user.name}</div>
                  <div className="text-[10px] text-slate-500 capitalize">{user.role}</div>
                </div>
                <button onClick={handleLogout} className="text-xs text-red-600 font-semibold hover:text-red-700">Logout</button>
              </div>
            </>
          )}
          {!user && (
            <div className="flex flex-col gap-2 pt-2">
              <Link to="/login" className="block text-center px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg">Login</Link>
              <Link to="/register" className="block text-center px-4 py-2 text-xs font-medium text-white bg-indigo-600 rounded-lg">Register</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
