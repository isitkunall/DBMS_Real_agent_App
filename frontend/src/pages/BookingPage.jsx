import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Calendar, Compass, Clock, CheckCircle } from 'lucide-react';

const BookingPage = () => {
  const { id } = useParams(); // property ID
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [dates, setDates] = useState({ start_date: '', end_date: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const res = await api.get(`/properties/${id}`);
        setProperty(res.data);
      } catch (err) {
        toast.error('Failed to load property');
        navigate('/properties');
      }
    };
    fetchProperty();
  }, [id, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/bookings', {
        property_id: Number(id),
        start_date: dates.start_date,
        end_date: dates.end_date
      });
      toast.success('Booking initiated! Proceed to payment.');
      navigate(`/payment/${res.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating booking');
    } finally {
      setSubmitting(false);
    }
  };

  if (!property) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden p-6 space-y-6">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block mb-1">Confirm Dates</span>
          <h2 className="text-xl font-bold text-slate-800">Book Hostel Space</h2>
          <p className="text-xs text-slate-500 font-semibold mt-1 flex items-center gap-1">
            {property.title} • {property.city}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">Check-in Date</label>
            <input
              type="date"
              required
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={dates.start_date}
              onChange={e => setDates({ ...dates, start_date: e.target.value })}
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">Check-out Date</label>
            <input
              type="date"
              required
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={dates.end_date}
              onChange={e => setDates({ ...dates, end_date: e.target.value })}
            />
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
            <span className="text-xs font-semibold text-slate-500">Rent Cost</span>
            <span className="text-lg font-extrabold text-indigo-600">₹{parseFloat(property.price)}/mo</span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm disabled:opacity-50"
          >
            Confirm Dates & Proceed
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookingPage;
