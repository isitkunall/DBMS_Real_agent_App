import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';
import { Heart, ArrowRightLeft, Trash2, Plus, Sparkles, Star, Shield, LayoutGrid } from 'lucide-react';

const Favorites = () => {
  const [watchlist, setWatchlist] = useState([]);
  const [comparisons, setComparisons] = useState([]);
  const [loading, setLoading] = useState(true);

  // Compare selection state
  const [selectedIds, setSelectedIds] = useState([]);
  const [comparisonName, setComparisonName] = useState('');
  const [compareResult, setCompareResult] = useState(null);

  const fetchComparisonData = async () => {
    try {
      // Use /watchlist since /favorites queries prisma.favorite which is absent in schema.prisma
      const [watchRes, compRes] = await Promise.all([
        api.get('/watchlist'),
        api.get('/comparisons')
      ]);
      setWatchlist(watchRes.data);
      setComparisons(compRes.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load watchlist or comparison boards');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComparisonData();
  }, []);

  const handleRemoveWatchlist = async (propertyId) => {
    try {
      await api.delete(`/watchlist/${propertyId}`);
      toast.success('Removed from watchlist');
      fetchComparisonData();
    } catch (err) {
      toast.error('Failed to remove from watchlist');
    }
  };

  const handleToggleSelect = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(x => x !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleRunComparison = async () => {
    if (selectedIds.length < 2) {
      toast.info('Select at least 2 properties to run comparison');
      return;
    }
    try {
      const res = await api.get(`/properties/compare?ids=${selectedIds.join(',')}`);
      setCompareResult(res.data);
    } catch (err) {
      toast.error('Failed to execute comparison');
    }
  };

  const handleSaveComparison = async (e) => {
    e.preventDefault();
    if (selectedIds.length === 0 || !comparisonName) {
      toast.error('Provide a name and select properties first');
      return;
    }
    try {
      await api.post('/comparisons', {
        name: comparisonName,
        propertyIds: selectedIds
      });
      toast.success('Comparison board saved successfully!');
      setComparisonName('');
      setSelectedIds([]);
      setCompareResult(null);
      fetchComparisonData();
    } catch (err) {
      toast.error('Failed to save comparison');
    }
  };

  const handleDeleteComparison = async (id) => {
    if (window.confirm('Delete this saved comparison board?')) {
      try {
        await api.delete(`/comparisons/${id}`);
        toast.success('Comparison deleted');
        fetchComparisonData();
      } catch (err) {
        toast.error('Failed to delete comparison');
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Comparisons & Watchlist Board</h1>
        <p className="text-slate-500 mt-1">Select saved properties to compare pricing, trust scores, and student living indexes.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Watchlist selection */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Heart className="h-5 w-5 text-indigo-500" /> My Saved Watchlist
            </h2>

            {watchlist.length === 0 ? (
              <p className="text-slate-500 text-sm">You haven't watchlisted any properties yet. Discover rooms on the search page.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {watchlist.map(p => (
                  <div key={p.id} className="p-4 bg-slate-50 border border-slate-100 rounded-xl flex justify-between items-start gap-4">
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        className="mt-1.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        checked={selectedIds.includes(p.id)}
                        onChange={() => handleToggleSelect(p.id)}
                      />
                      <div>
                        <h4 className="text-sm font-bold text-slate-800 line-clamp-1">{p.title}</h4>
                        <p className="text-xs text-slate-400 capitalize">{p.city} • {p.type}</p>
                        <span className="text-sm font-extrabold text-indigo-600 mt-1 block">₹{parseFloat(p.price)}/mo</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleRemoveWatchlist(p.id)}
                      className="text-slate-400 hover:text-red-600 p-1"
                      title="Remove Watchlist"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {selectedIds.length >= 2 && (
              <div className="mt-6 border-t border-slate-100 pt-4 flex gap-3">
                <button
                  onClick={handleRunComparison}
                  className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  <ArrowRightLeft className="h-3.5 w-3.5 mr-1.5" /> Compare Selected
                </button>
              </div>
            )}
          </div>

          {/* Dynamic Comparison Board Result */}
          {compareResult && (
            <div className="bg-white rounded-2xl border border-indigo-100 shadow-sm p-6 space-y-6">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-1.5">
                <Sparkles className="h-5 w-5 text-indigo-500" /> Comparison Matrix
              </h2>

              <div className="overflow-x-auto">
                <table className="min-w-full text-sm divide-y divide-slate-100">
                  <thead>
                    <tr className="divide-x divide-slate-100 bg-slate-50">
                      <th className="px-4 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Metric</th>
                      {compareResult.map(p => (
                        <th key={p.id} className="px-4 py-3 text-left text-xs font-bold text-slate-800">{p.title}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 divide-x divide-slate-100">
                    <tr>
                      <td className="px-4 py-3 font-semibold text-slate-500">Rent Cost</td>
                      {compareResult.map(p => (
                        <td key={p.id} className="px-4 py-3 font-extrabold text-indigo-600">₹{parseFloat(p.price)}/mo</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-semibold text-slate-500">City / Zone</td>
                      {compareResult.map(p => (
                        <td key={p.id} className="px-4 py-3 text-slate-700 capitalize">{p.city}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-semibold text-slate-500">Living Score</td>
                      {compareResult.map(p => (
                        <td key={p.id} className="px-4 py-3 text-slate-700 font-bold">
                          {p.livingScore > 0 ? `★ ${p.livingScore}` : 'No reviews'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-semibold text-slate-500">Trust Score</td>
                      {compareResult.map(p => (
                        <td key={p.id} className="px-4 py-3 text-slate-700 font-bold">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${p.trustScore >= 4.5 ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-slate-50 text-slate-700 border border-slate-200'}`}>
                            🛡 {parseFloat(p.trustScore)}
                          </span>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-semibold text-slate-500">Amenities</td>
                      {compareResult.map(p => (
                        <td key={p.id} className="px-4 py-3 text-xs text-slate-500">
                          {p.amenities?.join(', ') || 'None listed'}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Save board form */}
              <form onSubmit={handleSaveComparison} className="border-t border-slate-100 pt-4 flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  placeholder="Save comparison name (e.g. North Campus Double Room)"
                  className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  value={comparisonName}
                  onChange={e => setComparisonName(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                >
                  Save Comparison Board
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Right: Saved Comparisons list */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-1.5">
              <LayoutGrid className="h-5 w-5 text-indigo-500" /> Saved Comparison Boards
            </h2>

            {comparisons.length === 0 ? (
              <p className="text-xs text-slate-500 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                You haven't saved any comparison boards. Select hostels above to create one.
              </p>
            ) : (
              <div className="space-y-3">
                {comparisons.map(c => (
                  <div key={c.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-2">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold text-slate-800">{c.name}</h4>
                      <button
                        onClick={() => handleDeleteComparison(c.id)}
                        className="text-slate-400 hover:text-red-600 p-0.5"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="text-[10px] text-slate-500">
                      <strong>Hostels:</strong> {c.properties?.map(p => p.title).join(', ')}
                    </div>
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

export default Favorites;
