import React, { useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { AuthContext } from '../context/AuthContext';
import { ShoppingBag, Plus, Tag, HelpCircle, User, Filter, AlertCircle } from 'lucide-react';

const Marketplace = () => {
  const { user } = useContext(AuthContext);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Upload item form state
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadData, setUploadData] = useState({
    title: '',
    description: '',
    price: '',
    category: 'books',
    imageUrl: ''
  });

  const fetchItems = async () => {
    try {
      const res = await api.get('/marketplace');
      setItems(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load essentials marketplace');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleUploadItem = async (e) => {
    e.preventDefault();
    if (!uploadData.title || !uploadData.price || !uploadData.category) {
      toast.error('Please complete the listing fields');
      return;
    }
    const priceVal = parseFloat(uploadData.price);
    if (isNaN(priceVal) || priceVal < 0) {
      toast.error('Price must be a valid number');
      return;
    }

    try {
      await api.post('/marketplace', {
        ...uploadData,
        price: priceVal
      });
      toast.success('Essentials item listed successfully!');
      setUploadData({ title: '', description: '', price: '', category: 'books', imageUrl: '' });
      setShowUploadModal(false);
      fetchItems();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to list item');
    }
  };

  const handleMarkAsSold = async (itemId) => {
    try {
      await api.put(`/marketplace/${itemId}/status`, { status: 'sold' });
      toast.success('Item marked as sold!');
      fetchItems();
    } catch (err) {
      toast.error('Failed to update item status');
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (window.confirm('Are you sure you want to delete this listing?')) {
      try {
        await api.delete(`/marketplace/${itemId}`);
        toast.success('Listing deleted!');
        fetchItems();
      } catch (err) {
        toast.error('Failed to delete item listing');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const filteredItems = categoryFilter === 'all'
    ? items
    : items.filter(item => item.category === categoryFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Student Essentials Marketplace</h1>
          <p className="text-slate-500 mt-1">Buy and sell second-hand textbooks, furniture, electronics, and study gear.</p>
        </div>
        {user && user.role === 'student' && (
          <button
            onClick={() => setShowUploadModal(true)}
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus className="h-4 w-4 mr-2" /> List an Item
          </button>
        )}
      </div>

      {/* Category Filter Bar */}
      <div className="flex flex-wrap gap-2 mb-8 bg-slate-100 p-1.5 rounded-xl max-w-2xl">
        {['all', 'books', 'furniture', 'electronics', 'clothing', 'other'].map(cat => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${categoryFilter === cat ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-100 shadow-sm">
          <AlertCircle className="h-8 w-8 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 text-sm">No items found in this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {filteredItems.map(item => (
            <div key={item.id} className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition-all hover-scale">
              <div>
                <div className="h-48 bg-slate-50 flex items-center justify-center relative border-b border-slate-100/50">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
                  ) : (
                    <ShoppingBag className="h-12 w-12 text-slate-300" />
                  )}
                  <span className="absolute top-2.5 right-2.5 text-[10px] font-bold uppercase tracking-wider bg-white px-2 py-0.5 rounded-md text-slate-600 border border-slate-100">
                    {item.category}
                  </span>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex justify-between items-start">
                    <h3 className="text-sm font-bold text-slate-800 line-clamp-1">{item.title}</h3>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2 min-h-[32px]">{item.description}</p>
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">Price</span>
                  <span className="text-md font-extrabold text-indigo-600">₹{parseFloat(item.price)}</span>
                </div>

                {user && user.id === item.sellerId ? (
                  <div className="flex gap-2">
                    {item.status !== 'sold' && (
                      <button
                        onClick={() => handleMarkAsSold(item.id)}
                        className="px-2 py-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 rounded border border-emerald-100 hover:bg-emerald-100"
                      >
                        Sold
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      className="px-2 py-1 text-[10px] font-bold text-red-600 bg-red-50 rounded border border-red-100 hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </div>
                ) : (
                  <span className="text-[10px] text-slate-400 font-medium">Seller ID: {item.sellerId}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xl max-w-md w-full p-6 space-y-4 m-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-800">List an Item for Sale</h2>
              <button onClick={() => setShowUploadModal(false)} className="text-slate-400 hover:text-slate-600 font-bold">×</button>
            </div>

            <form onSubmit={handleUploadItem} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Item Title</label>
                <input
                  type="text"
                  placeholder="e.g. Study desk, organic chem textbook"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={uploadData.title}
                  onChange={e => setUploadData({ ...uploadData, title: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Price (₹)</label>
                <input
                  type="number"
                  placeholder="Price in INR"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={uploadData.price}
                  onChange={e => setUploadData({ ...uploadData, price: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Category</label>
                <select
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={uploadData.category}
                  onChange={e => setUploadData({ ...uploadData, category: e.target.value })}
                  required
                >
                  <option value="books">Books</option>
                  <option value="furniture">Furniture</option>
                  <option value="electronics">Electronics</option>
                  <option value="clothing">Clothing</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Image URL (Optional)</label>
                <input
                  type="text"
                  placeholder="Image link"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={uploadData.imageUrl}
                  onChange={e => setUploadData({ ...uploadData, imageUrl: e.target.value })}
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">Description</label>
                <textarea
                  placeholder="Details on condition, age, usage..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 min-h-[80px]"
                  value={uploadData.description}
                  onChange={e => setUploadData({ ...uploadData, description: e.target.value })}
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
              >
                Create Listing
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Marketplace;
