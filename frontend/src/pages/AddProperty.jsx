import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Plus, Compass, DollarSign, Home, CheckCircle } from 'lucide-react';

const AddProperty = () => {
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
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      // Parse amenities and images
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

      await api.post('/properties', payload);
      toast.success('Property successfully added!');
      navigate('/agent/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error adding property');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden p-6 space-y-6">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block mb-1">Agent listing</span>
          <h2 className="text-xl font-bold text-slate-800">Add Hostel / Room</h2>
          <p className="text-xs text-slate-400 mt-1 font-semibold">List a new accommodation space on StaySphere discover board.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">Room Title</label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              placeholder="e.g. Luxury Single Room near North Campus"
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
                placeholder="Delhi"
                value={formData.city}
                onChange={e => setFormData({ ...formData, city: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-400 block mb-1">Monthly Rent Price (₹)</label>
              <input
                type="number"
                required
                min="1"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none"
                placeholder="8500"
                value={formData.price}
                onChange={e => setFormData({ ...formData, price: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">Exact Address</label>
            <input
              type="text"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none"
              placeholder="House 12, Block B, Main Road"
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
            <label className="text-xs font-bold text-slate-400 block mb-1">Included Amenities (Comma-separated)</label>
            <input
              type="text"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none"
              placeholder="WiFi, Air Conditioning, Laundry, Gym"
              value={formData.amenitiesInput}
              onChange={e => setFormData({ ...formData, amenitiesInput: e.target.value })}
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">Photo Links (Comma-separated URLs)</label>
            <input
              type="text"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none"
              placeholder="http://domain.com/photo1.jpg, http://domain.com/photo2.jpg"
              value={formData.imagesInput}
              onChange={e => setFormData({ ...formData, imagesInput: e.target.value })}
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">Room Description</label>
            <textarea
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none min-h-[100px]"
              placeholder="Details about water timings, safety rules, security deposits..."
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm disabled:opacity-50"
          >
            Create Room Listing
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddProperty;
