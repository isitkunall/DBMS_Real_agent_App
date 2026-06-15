import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Home, Compass, DollarSign, CheckCircle } from 'lucide-react';

const EditProperty = () => {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    address: '',
    city: '',
    price: '',
    type: 'apartment',
    status: 'available',
    amenitiesInput: '',
    imagesInput: ''
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const res = await api.get(`/properties/${id}`);
        // The endpoint returns { amenities: [...], images: [...] }
        setFormData({
          title: res.data.title || '',
          description: res.data.description || '',
          address: res.data.address || '',
          city: res.data.city || '',
          price: res.data.price || '',
          type: res.data.type || 'apartment',
          status: res.data.status || 'available',
          amenitiesInput: res.data.amenities?.join(', ') || '',
          imagesInput: res.data.images?.join(', ') || ''
        });
      } catch (err) {
        toast.error('Failed to load property');
        navigate('/agent/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchProperty();
  }, [id, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const amenities = formData.amenitiesInput
        .split(',')
        .map(a => a.trim())
        .filter(Boolean);
      const images = formData.imagesInput
        .split(',')
        .map(i => i.trim())
        .filter(Boolean);

      const payload = {
        title: formData.title,
        description: formData.description,
        address: formData.address,
        city: formData.city,
        price: parseFloat(formData.price),
        type: formData.type,
        status: formData.status,
        amenities,
        images
      };

      await api.put(`/properties/${id}`, payload);
      toast.success('Property details updated successfully!');
      navigate('/agent/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error updating property');
    } finally {
      setSubmitting(false);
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
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden p-6 space-y-6">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block mb-1">Agent Panel</span>
          <h2 className="text-xl font-bold text-slate-800">Edit Property Details</h2>
          <p className="text-xs text-slate-400 mt-1 font-semibold">Modify listed rooms, pricing, images or status updates.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">Room Title</label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-400 block mb-1">City</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none"
                value={formData.city}
                onChange={e => setFormData({ ...formData, city: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 block mb-1">Monthly Rent Cost (₹)</label>
              <input
                type="number"
                required
                min="1"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none"
                value={formData.price}
                onChange={e => setFormData({ ...formData, price: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">Address</label>
            <input
              type="text"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none"
              value={formData.address}
              onChange={e => setFormData({ ...formData, address: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-400 block mb-1">Property Type</label>
              <select
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                value={formData.type}
                onChange={e => setFormData({ ...formData, type: e.target.value })}
              >
                <option value="apartment">Apartment</option>
                <option value="house">House</option>
                <option value="villa">Villa</option>
                <option value="commercial">Commercial Hostel</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 block mb-1">Availability Status</label>
              <select
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                value={formData.status}
                onChange={e => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="available">Available</option>
                <option value="booked">Booked</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">Amenities (Comma-separated)</label>
            <input
              type="text"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none"
              value={formData.amenitiesInput}
              onChange={e => setFormData({ ...formData, amenitiesInput: e.target.value })}
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">Photos (Comma-separated links)</label>
            <input
              type="text"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none"
              value={formData.imagesInput}
              onChange={e => setFormData({ ...formData, imagesInput: e.target.value })}
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">Description</label>
            <textarea
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none min-h-[100px]"
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-1/3 inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm disabled:opacity-50"
            >
              Update Property
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProperty;
