import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Users, ArrowRightLeft, ShieldCheck, Star, BadgePercent, CheckCircle, HelpCircle, Layers, CreditCard } from 'lucide-react';

const Home = () => {
  return (
    <div className="relative min-h-screen bg-slate-50 overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob delay-2000"></div>

      {/* Hero Section */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-600 border border-indigo-100 mb-6 hover:bg-indigo-100 transition-colors cursor-pointer">
          🚀 Beyond Booking – Student Housing Ecosystem
        </span>
        <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight leading-none mb-6">
          Find, Compare, Verify & <br />
          <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">Live Better Together.</span>
        </h1>
        <p className="max-w-2xl mx-auto text-lg sm:text-xl text-slate-600 mb-8 font-medium">
          StaySphere goes beyond standard hostel listings. Form roommate groups, split shared expenses, schedule visits, swap bookings, raise maintenance logs, and buy/sell student essentials in a secure environment.
        </p>
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          <Link to="/properties" className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 text-base font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl hover:from-indigo-700 hover:to-purple-700 hover:shadow-lg transition-all transform hover:-translate-y-0.5">
            Discover Hostels
          </Link>
          <Link to="/register" className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 text-base font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:shadow-sm transition-all transform hover:-translate-y-0.5">
            Join the Community
          </Link>
        </div>

        {/* Live Counters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto mt-20 p-6 rounded-2xl glass shadow-sm">
          <div className="text-center border-r border-slate-200 last:border-none">
            <div className="text-3xl font-extrabold text-indigo-600">5.0 ★</div>
            <div className="text-sm font-semibold text-slate-500 mt-1">Average Living Rating</div>
          </div>
          <div className="text-center md:border-r border-slate-200 last:border-none">
            <div className="text-3xl font-extrabold text-indigo-600">100%</div>
            <div className="text-sm font-semibold text-slate-500 mt-1">Verified Properties</div>
          </div>
          <div className="text-center border-r border-slate-200 last:border-none">
            <div className="text-3xl font-extrabold text-indigo-600">1.2k+</div>
            <div className="text-sm font-semibold text-slate-500 mt-1">Active Roommates</div>
          </div>
          <div className="text-center last:border-none">
            <div className="text-3xl font-extrabold text-indigo-600">24/7</div>
            <div className="text-sm font-semibold text-slate-500 mt-1">Maintenance Support</div>
          </div>
        </div>
      </div>

      {/* Core Differentiators Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">What Makes StaySphere Different?</h2>
          <p className="text-lg text-slate-500 mt-4">We cover the complete student accommodation lifecycle with specialized toolsets.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="p-6 bg-white rounded-2xl shadow-sm hover:shadow-md transition-all hover-scale border border-slate-100 flex flex-col items-start">
            <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600 mb-5">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Property Trust Score</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Every room has a dynamic Trust Score computed from verification audits, cancellation ratios, and complaint resolution timelines. No fake listings.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-6 bg-white rounded-2xl shadow-sm hover:shadow-md transition-all hover-scale border border-slate-100 flex flex-col items-start">
            <div className="p-3 bg-purple-50 rounded-xl text-purple-600 mb-5">
              <Star className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Student Living Score</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Living standards broken down across 6 categories: wifi stability, food quality, security safety, study environment quietness, water access, and cleanliness.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-6 bg-white rounded-2xl shadow-sm hover:shadow-md transition-all hover-scale border border-slate-100 flex flex-col items-start">
            <div className="p-3 bg-pink-50 rounded-xl text-pink-600 mb-5">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Roommate Matching Engine</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Compare cleaning habits, sleep routines, guest limits, dietary styles, and programs of study to find and form roommate booking groups.
            </p>
          </div>

          {/* Card 4 */}
          <div className="p-6 bg-white rounded-2xl shadow-sm hover:shadow-md transition-all hover-scale border border-slate-100 flex flex-col items-start">
            <div className="p-3 bg-teal-50 rounded-xl text-teal-600 mb-5">
              <ArrowRightLeft className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Room Transfer Marketplace</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Need to move out early? Swap or list your active booking on our open marketplace for other verified students to take over, backed by legal audits.
            </p>
          </div>

          {/* Card 5 */}
          <div className="p-6 bg-white rounded-2xl shadow-sm hover:shadow-md transition-all hover-scale border border-slate-100 flex flex-col items-start">
            <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600 mb-5">
              <CreditCard className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Shared Expense Splitting</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Log bills, split costs with group members, and track paid settlements inside the student roommate groups dashboard. Clear balances easily.
            </p>
          </div>

          {/* Card 6 */}
          <div className="p-6 bg-white rounded-2xl shadow-sm hover:shadow-md transition-all hover-scale border border-slate-100 flex flex-col items-start">
            <div className="p-3 bg-orange-50 rounded-xl text-orange-600 mb-5">
              <Compass className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Buddy Program</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Connect with senior students in your program or area for peer guidance and campus advice before or after booking your room.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
