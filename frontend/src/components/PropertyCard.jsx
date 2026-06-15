import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Star, Shield, ArrowRight } from 'lucide-react';

const PropertyCard = ({ property }) => {
  // Extract images and scores
  const hasImage = property.images && property.images.length > 0;
  const imageUrl = hasImage ? property.images[0] : null;

  const trust = parseFloat(property.trustScore);
  const living = parseFloat(property.livingScore) || 0.0;

  return (
    <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition-all hover-scale">
      <div>
        {/* Photo Container */}
        <div className="h-44 bg-slate-50 relative border-b border-slate-100/30 overflow-hidden">
          {imageUrl ? (
            <img src={imageUrl} alt={property.title} className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full flex items-center justify-center text-slate-300 font-bold text-xs uppercase bg-slate-50">
              StaySphere Room
            </div>
          )}

          {/* Badges overlay */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
            <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wide border bg-white ${trust >= 4.5 ? 'text-amber-700 border-amber-200' : 'text-slate-600 border-slate-200'}`}>
              🛡 {trust >= 4.5 ? 'Gold Trust' : `${trust.toFixed(1)} Trust`}
            </span>
          </div>

          <span className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${property.status === 'available' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'} border`}>
            {property.status}
          </span>
        </div>

        {/* Content */}
        <div className="p-4 space-y-2">
          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block">{property.type}</span>
          <h3 className="text-sm font-bold text-slate-800 line-clamp-1">{property.title}</h3>
          
          <div className="flex items-center gap-1 text-[11px] text-slate-400 font-semibold">
            <MapPin className="h-3.5 w-3.5 text-slate-300" /> {property.city}
          </div>

          <div className="flex items-center gap-3 mt-3 pt-2 border-t border-slate-100/50 text-[10px] text-slate-500 font-semibold">
            <div className="flex items-center gap-0.5 text-amber-500">
              <Star className="h-3.5 w-3.5 fill-current" /> {living > 0 ? `${living.toFixed(1)}` : 'N/A'} Living
            </div>
            <span>•</span>
            <div>
              {property.totalReviews || 0} reviews
            </div>
          </div>
        </div>
      </div>

      {/* Pricing and Action */}
      <div className="p-4 border-t border-slate-100 flex justify-between items-center bg-slate-50/50">
        <div>
          <span className="text-[9px] text-slate-400 font-bold uppercase block">Rent Rate</span>
          <span className="text-md font-extrabold text-indigo-600">₹{parseFloat(property.price)}/mo</span>
        </div>

        <Link
          to={`/properties/${property.id}`}
          className="inline-flex items-center justify-center p-2 rounded-xl text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors border border-indigo-100"
          title="View Details"
        >
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
};

export default PropertyCard;
