import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import PropertyCard from '../components/PropertyCard';
import SearchBar from '../components/SearchBar';
import { SlidersHorizontal, AlertCircle } from 'lucide-react';

const PropertyList = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  // Advanced Filter state
  const [filters, setFilters] = useState({
    city: '',
    type: '',
    minPrice: '',
    maxPrice: ''
  });

  const fetchProperties = async (searchParams = '') => {
    setLoading(true);
    try {
      const res = await api.get(`/properties${searchParams}`);
      // The API returns { properties: [...], meta: {...} }
      setProperties(res.data.properties || res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties(location.search);
  }, [location.search]);

  const handleSearch = (searchFilters) => {
    const combined = { ...filters, ...searchFilters };
    applyFilters(combined);
  };

  const applyFilters = (activeFilters) => {
    const query = new URLSearchParams();
    if (activeFilters.city) query.append('city', activeFilters.city);
    if (activeFilters.type) query.append('type', activeFilters.type);
    if (activeFilters.minPrice) query.append('minPrice', activeFilters.minPrice);
    if (activeFilters.maxPrice) query.append('maxPrice', activeFilters.maxPrice);
    
    fetchProperties(`?${query.toString()}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Discover Accommodations</h1>
        <p className="text-slate-500 mt-1 font-medium">Find verified student hosteling and co-living housing spaces.</p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Filters */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 h-fit space-y-6">
          <h3 className="text-md font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <SlidersHorizontal className="h-4 w-4 text-indigo-500" /> Advanced Filters
          </h3>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-400 block mb-1">City Location</label>
              <input
                type="text"
                placeholder="e.g. Delhi, Mumbai"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                value={filters.city}
                onChange={e => {
                  const updated = { ...filters, city: e.target.value };
                  setFilters(updated);
                  applyFilters(updated);
                }}
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 block mb-1">Accommodation Type</label>
              <select
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                value={filters.type}
                onChange={e => {
                  const updated = { ...filters, type: e.target.value };
                  setFilters(updated);
                  applyFilters(updated);
                }}
              >
                <option value="">All Types</option>
                <option value="apartment">Apartment</option>
                <option value="house">House</option>
                <option value="villa">Villa</option>
                <option value="commercial">Commercial Hostel</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Min Price</label>
                <input
                  type="number"
                  placeholder="Min"
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none"
                  value={filters.minPrice}
                  onChange={e => {
                    const updated = { ...filters, minPrice: e.target.value };
                    setFilters(updated);
                    applyFilters(updated);
                  }}
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">Max Price</label>
                <input
                  type="number"
                  placeholder="Max"
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none"
                  value={filters.maxPrice}
                  onChange={e => {
                    const updated = { ...filters, maxPrice: e.target.value };
                    setFilters(updated);
                    applyFilters(updated);
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* List Content */}
        <div className="lg:col-span-3 space-y-6">
          <SearchBar onSearch={handleSearch} />

          {loading ? (
            <div className="flex items-center justify-center min-h-[40vh]">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600"></div>
            </div>
          ) : properties.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <AlertCircle className="h-8 w-8 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No accommodations listed matching your search criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {properties.map(property => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyList;
