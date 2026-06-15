import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';
import { Star, MessageSquare, Award, User, Clock, CheckCircle } from 'lucide-react';

const ReviewList = ({ propertyId }) => {
  const [reviews, setReviews] = useState([]);
  const [livingScore, setLivingScore] = useState(null);
  const [loading, setLoading] = useState(true);

  const [newReview, setNewReview] = useState({
    ratingFood: 10,
    ratingWifi: 10,
    ratingSafety: 10,
    ratingStudyEnv: 10,
    ratingWater: 10,
    ratingCleanliness: 10,
    comment: '',
    bookingId: ''
  });

  const { user } = useContext(AuthContext);
  const [myBookings, setMyBookings] = useState([]);

  const fetchReviews = async () => {
    try {
      const res = await api.get(`/reviews/${propertyId}`);
      setReviews(res.data);
      const scoreRes = await api.get(`/reviews/score/${propertyId}`);
      setLivingScore(scoreRes.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyBookings = async () => {
    try {
      const res = await api.get('/bookings/my');
      // Filter to only include confirmed/completed bookings for THIS property
      const validBookings = res.data.filter(b => b.property_id === Number(propertyId) && ['confirmed', 'completed'].includes(b.status));
      setMyBookings(validBookings);
      if (validBookings.length > 0) {
        setNewReview(prev => ({ ...prev, bookingId: validBookings[0].id }));
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchReviews();
    if (user) {
      fetchMyBookings();
    }
  }, [propertyId, user]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!newReview.bookingId) {
      toast.error('No eligible booking found to review.');
      return;
    }
    try {
      await api.post('/reviews', newReview);
      toast.success('Detailed review added successfully!');
      setNewReview({
        ratingFood: 10,
        ratingWifi: 10,
        ratingSafety: 10,
        ratingStudyEnv: 10,
        ratingWater: 10,
        ratingCleanliness: 10,
        comment: '',
        bookingId: newReview.bookingId
      });
      fetchReviews();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error submitting review');
    }
  };

  if (loading) return <div className="text-slate-500 text-sm">Loading reviews...</div>;

  return (
    <div className="space-y-6">
      {/* Review Submission Form */}
      {myBookings.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <h3 className="text-md font-bold text-slate-800 flex items-center gap-1.5">
            <CheckCircle className="h-5 w-5 text-indigo-500" /> Leave a Detailed Review
          </h3>
          <form onSubmit={handleSubmitReview} className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { label: 'Food Quality', key: 'ratingFood' },
                { label: 'WiFi Speed/Stability', key: 'ratingWifi' },
                { label: 'Safety & Security', key: 'ratingSafety' },
                { label: 'Study Environment', key: 'ratingStudyEnv' },
                { label: 'Water Access', key: 'ratingWater' },
                { label: 'Cleanliness & Hygiene', key: 'ratingCleanliness' }
              ].map(m => (
                <div key={m.key}>
                  <label className="text-xs font-bold text-slate-400 block mb-1">{m.label}</label>
                  <select
                    className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg bg-white"
                    value={newReview[m.key]}
                    onChange={e => setNewReview({ ...newReview, [m.key]: parseInt(e.target.value) })}
                  >
                    {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(num => (
                      <option key={num} value={num}>{num} / 10</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 block mb-1">Your Comment</label>
              <textarea
                required
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:outline-none min-h-[80px]"
                placeholder="Describe food, roommates, and overall hostel living standards..."
                value={newReview.comment}
                onChange={e => setNewReview({ ...newReview, comment: e.target.value })}
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
            >
              Submit Review
            </button>
          </form>
        </div>
      )}

      {/* Living Score Breakdown Banner */}
      {livingScore && (
        <div className="bg-indigo-50/40 p-6 rounded-2xl border border-indigo-100/50 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-md font-bold text-indigo-900 flex items-center gap-1.5">
              <Award className="h-5 w-5 text-indigo-600" /> Student Living Score
            </h3>
            <span className="text-2xl font-extrabold text-indigo-700">★ {livingScore.livingScore} / 10</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 text-center text-xs">
            <div className="p-2 bg-white rounded-lg border border-slate-100 font-medium text-slate-700">
              Food: {livingScore.avgFood}
            </div>
            <div className="p-2 bg-white rounded-lg border border-slate-100 font-medium text-slate-700">
              WiFi: {livingScore.avgWifi}
            </div>
            <div className="p-2 bg-white rounded-lg border border-slate-100 font-medium text-slate-700">
              Safety: {livingScore.avgSafety}
            </div>
            <div className="p-2 bg-white rounded-lg border border-slate-100 font-medium text-slate-700">
              Study: {livingScore.avgStudyEnv}
            </div>
            <div className="p-2 bg-white rounded-lg border border-slate-100 font-medium text-slate-700">
              Water: {livingScore.avgWater}
            </div>
            <div className="p-2 bg-white rounded-lg border border-slate-100 font-medium text-slate-700">
              Clean: {livingScore.avgCleanliness}
            </div>
          </div>
          <small className="text-[10px] text-slate-400 block text-center font-medium">
            Based on {livingScore.totalReviews} verified student reviews
          </small>
        </div>
      )}

      {/* Reviews feed list */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-indigo-500" /> Reviews Feed
        </h3>

        {reviews.length === 0 ? (
          <p className="text-slate-500 text-xs py-4">No reviews logged yet. Be the first to add one!</p>
        ) : (
          <div className="space-y-4 divide-y divide-slate-100">
            {reviews.map(r => (
              <div key={r.id} className="pt-4 first:pt-0 space-y-2">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-slate-100 rounded-full text-slate-600">
                      <User className="h-3.5 w-3.5" />
                    </div>
                    <span className="text-xs font-bold text-slate-700">{r.user?.name || 'StaySphere Student'}</span>
                  </div>
                  <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 flex items-center gap-1">
                    WiFi: {r.ratingWifi} • Clean: {r.ratingCleanliness} • Food: {r.ratingFood}
                  </span>
                </div>
                <p className="text-xs text-slate-600 pl-7 leading-relaxed font-medium">"{r.comment}"</p>
                <span className="text-[10px] text-slate-400 pl-7 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {new Date(r.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewList;
