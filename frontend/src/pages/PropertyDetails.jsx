import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AuthContext } from '../context/AuthContext';
import ReviewList from '../components/ReviewList';
import { toast } from 'react-toastify';
import { Heart, Compass, ShieldAlert, Award, Calendar, Wrench, CheckCircle, ArrowRightLeft, Star, MapPin, User, ChevronRight } from 'lucide-react';

const PropertyDetails = () => {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Visit Tour Scheduling state
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [visitDate, setVisitDate] = useState('');
  const [visitTime, setVisitTime] = useState('10:00 AM');

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const res = await api.get(`/properties/${id}`);
        setProperty(res.data);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load property details');
      } finally {
        setLoading(false);
      }
    };

    const checkFavorite = async () => {
      if (!user) return;
      try {
        const res = await api.get('/watchlist');
        if (res.data.find(f => f.id === Number(id))) {
          setIsFavorite(true);
        }
      } catch (e) {
        console.error(e);
      }
    };

    fetchProperty();
    checkFavorite();
  }, [id, user]);

  const toggleFavorite = async () => {
    if (!user) {
      toast.info('Please login to watchlist rooms');
      return navigate('/login');
    }
    try {
      if (isFavorite) {
        await api.delete(`/watchlist/${id}`);
        setIsFavorite(false);
        toast.success('Removed from watchlist');
      } else {
        await api.post('/watchlist', { propertyId: id });
        setIsFavorite(true);
        toast.success('Added to watchlist');
      }
    } catch (err) {
      toast.error('Error updating watchlist status');
    }
  };

  const handleScheduleVisit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.info('Please login to schedule visit tours');
      return navigate('/login');
    }
    try {
      await api.post('/visits', {
        property_id: Number(id),
        visit_date: visitDate,
        visit_time: visitTime
      });
      toast.success('Property tour scheduled successfully!');
      setShowVisitModal(false);
      setVisitDate('');
    } catch (err) {
      toast.error('Failed to schedule visit tour');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!property) return <div className="text-center text-red-600 py-10 font-bold">Property not found</div>;

  // Determine trust badge color/text
  const score = parseFloat(property.trustScore);
  let badgeColor = 'bg-slate-50 text-slate-700 border-slate-200';
  let badgeLabel = 'Bronze Trust Rating';
  if (score >= 4.5) {
    badgeColor = 'bg-amber-50 text-amber-800 border-amber-200';
    badgeLabel = 'Gold Certified Trust';
  } else if (score >= 3.5) {
    badgeColor = 'bg-slate-100 text-slate-800 border-slate-300';
    badgeLabel = 'Silver Verified Trust';
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold mb-6">
        <Link to="/" className="hover:text-slate-600">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link to="/properties" className="hover:text-slate-600">Properties</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-slate-600 truncate">{property.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Room details and reviews */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Info */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden p-6 space-y-6">
            <div className="flex justify-between items-start gap-4 flex-wrap">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{property.title}</h1>
                <p className="text-sm text-slate-500 font-semibold mt-1 flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-slate-400" /> {property.address || property.city}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={toggleFavorite}
                  className={`inline-flex items-center justify-center p-2.5 rounded-xl border transition-all ${isFavorite ? 'bg-rose-50 border-rose-200 text-rose-600' : 'bg-white border-slate-200 text-slate-400 hover:text-rose-600'}`}
                >
                  <Heart className="h-5 w-5 fill-current" />
                </button>
                <button
                  onClick={() => setShowVisitModal(true)}
                  className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
                >
                  <Calendar className="h-4 w-4 mr-2" /> Schedule Visit
                </button>
              </div>
            </div>

            {/* Images Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {property.images && property.images.length > 0 ? (
                property.images.map((img, index) => (
                  <div key={index} className="h-64 rounded-xl overflow-hidden bg-slate-50 border border-slate-100">
                    <img src={img} alt={`${property.title} gallery ${index}`} className="h-full w-full object-cover" />
                  </div>
                ))
              ) : (
                <div className="h-64 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-slate-400 text-sm font-semibold col-span-2">
                  No images listed for this hostel.
                </div>
              )}
            </div>

            {/* Badges Grid */}
            <div className="flex flex-wrap gap-3">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${badgeColor}`}>
                🛡 {badgeLabel} (Score: {score})
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 capitalize">
                🏠 {property.type}
              </span>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${property.status === 'available' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'}`}>
                {property.status}
              </span>
            </div>

            {/* Room description */}
            <div className="space-y-2.5">
              <h3 className="text-lg font-bold text-slate-800">Description</h3>
              <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">{property.description || 'No description listed.'}</p>
            </div>

            {/* Amenities Grid */}
            {property.amenities && property.amenities.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-lg font-bold text-slate-800">Included Amenities</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {property.amenities.map((amenity, index) => (
                    <span key={index} className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs font-semibold text-slate-600 text-center capitalize">
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Agent / Owner Card */}
            {property.agent && (
              <div className="border-t border-slate-100 pt-6 space-y-3">
                <h3 className="text-lg font-bold text-slate-800">Hostel Owner / Agent</h3>
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex gap-3.5 items-start">
                  <div className="h-10 w-10 bg-indigo-100 text-indigo-600 font-bold rounded-full flex items-center justify-center text-sm shrink-0">
                    {property.agent.user?.name?.[0] || 'A'}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800">{property.agent.user?.name}</h4>
                    <p className="text-xs text-slate-400 capitalize mt-0.5">Verified Agent Rating: ★ {parseFloat(property.agent.rating)} / 5</p>
                    {property.agent.bio && <p className="text-xs text-slate-500 mt-2 bg-white p-2.5 rounded-lg border border-slate-100 italic">"{property.agent.bio}"</p>}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Detailed Reviews Feed Component */}
          <ReviewList propertyId={id} />
        </div>

        {/* Right Col: Sticky Booking pricing */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sticky top-20 space-y-4">
            <div className="flex justify-between items-baseline">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Monthly Rent</span>
              <div className="text-right">
                <span className="text-3xl font-extrabold text-indigo-600">₹{parseFloat(property.price)}</span>
                <span className="text-xs text-slate-400 block font-semibold">excluding utilities</span>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-3">
              {property.status === 'available' ? (
                <Link
                  to={`/book/${property.id}`}
                  className="w-full inline-flex items-center justify-center px-4 py-3 text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg text-center"
                >
                  Book Accommodations
                </Link>
              ) : (
                <button
                  disabled
                  className="w-full inline-flex items-center justify-center px-4 py-3 text-sm font-bold text-slate-400 bg-slate-100 rounded-xl border border-slate-200 cursor-not-allowed text-center"
                >
                  Hostel Booked Out
                </button>
              )}
            </div>
            <small className="text-[10px] text-slate-400 block text-center leading-relaxed font-semibold">
              Prices validated against local property records.
            </small>
          </div>
        </div>
      </div>

      {/* Tour scheduling Visit Modal */}
      {showVisitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xl max-w-sm w-full p-6 space-y-4 m-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-800">Schedule property tour visit</h2>
              <button onClick={() => setShowVisitModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">×</button>
            </div>

            <form onSubmit={handleScheduleVisit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Select Visit Date</label>
                <input
                  type="date"
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={visitDate}
                  onChange={e => setVisitDate(e.target.value)}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Select Visit Time</label>
                <select
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={visitTime}
                  onChange={e => setVisitTime(e.target.value)}
                >
                  <option value="09:00 AM">09:00 AM</option>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="11:00 AM">11:00 AM</option>
                  <option value="12:00 PM">12:00 PM</option>
                  <option value="02:00 PM">02:00 PM</option>
                  <option value="03:00 PM">03:00 PM</option>
                  <option value="04:00 PM">04:00 PM</option>
                  <option value="05:00 PM">05:00 PM</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
              >
                Schedule Tour
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PropertyDetails;
