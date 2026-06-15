import React, { useState } from 'react';
import { Search } from 'lucide-react';

const SearchBar = ({ onSearch }) => {
  const [city, setCity] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch({ city });
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="relative flex items-center bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden p-1.5 focus-within:ring-1 focus-within:ring-indigo-500 transition-all">
        <span className="pl-3.5 text-slate-400">
          <Search className="h-4 w-4" />
        </span>
        <input
          type="text"
          placeholder="Search hostels by city location (e.g. Delhi, Bangalore)..."
          className="flex-1 px-3 py-2 text-sm text-slate-700 bg-transparent focus:outline-none placeholder-slate-400 font-medium"
          value={city}
          onChange={e => setCity(e.target.value)}
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center px-5 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm cursor-pointer"
        >
          Search
        </button>
      </div>
    </form>
  );
};

export default SearchBar;
