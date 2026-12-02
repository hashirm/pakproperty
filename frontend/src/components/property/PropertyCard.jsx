'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import {
  Bed,
  Bath,
  Maximize,
  MapPin,
  Heart,
  Phone,
  MessageCircle,
  ShieldCheck,
  CheckCircle2,
  Camera,
  Clock,
} from 'lucide-react';

export const PropertyCard = ({
  property,
  onFavoriteToggle,
  isInitialFavorite = false,
}) => {
  const { user } = useAuth();
  const [isFavorite, setIsFavorite] = useState(isInitialFavorite);
  const [isFavLoading, setIsFavLoading] = useState(false);

  const handleFavoriteClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.info('Please sign in to save properties to your favorites.');
      return;
    }

    try {
      setIsFavLoading(true);
      const res = await api.favorites.toggle(property._id);
      setIsFavorite(res.isFavorite);
      toast.success(res.isFavorite ? 'Saved to favorites!' : 'Removed from favorites.');
      if (onFavoriteToggle) {
        onFavoriteToggle(property._id, res.isFavorite);
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
      toast.error('Could not update favorites.');
    } finally {
      setIsFavLoading(false);
    }
  };

  const sellerPhone = property.user?.phone || '+923000000000';
  const whatsappNumber = property.user?.whatsapp || sellerPhone;
  const sanitizedWhatsApp = whatsappNumber.replace(/[^0-9]/g, '');

  const defaultImage =
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80';
  const displayImage = property.featuredImage || property.images?.[0]?.url || defaultImage;
  const photoCount = property.images?.length || 1;

  return (
    <div className="group bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-xl hover:border-emerald-200 transition-all duration-300 flex flex-col">
      {/* Image Header */}
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <Link href={`/property/${property._id}`} className="block w-full h-full">
          <img
            src={displayImage}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent pointer-events-none" />
        </Link>

        {/* Top-left Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          <span
            className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg shadow-sm ${
              property.purpose === 'sale'
                ? 'bg-emerald-600 text-white'
                : 'bg-blue-600 text-white'
            }`}
          >
            For {property.purpose}
          </span>

          {property.isFeatured && (
            <span className="text-[10px] font-black uppercase tracking-wider bg-amber-500 text-white px-2.5 py-1 rounded-lg shadow-sm">
              ★ Super Hot
            </span>
          )}
        </div>

        {/* Save Favorite Button */}
        <button
          type="button"
          onClick={handleFavoriteClick}
          disabled={isFavLoading}
          aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-slate-700 hover:text-red-500 flex items-center justify-center shadow-md transition backdrop-blur-sm z-10"
        >
          <Heart
            className={`w-4 h-4 transition ${
              isFavorite ? 'fill-red-500 text-red-500' : 'text-slate-600'
            }`}
          />
        </button>

        {/* Bottom-left Verified + Bottom-right Photo Count */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-10 pointer-events-none">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded-md backdrop-blur-md">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            Verified
          </span>

          <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-slate-900/80 text-white px-2 py-0.5 rounded-md backdrop-blur-md">
            <Camera className="w-3 h-3" />
            {photoCount}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Prominent PKR Price Row (Zameen & Graana style) */}
          <div className="flex items-baseline justify-between gap-2 mb-1">
            <span className="text-xl font-black text-slate-900 tracking-tight">
              {property.displayPrice || `PKR ${property.price?.toLocaleString()}`}
            </span>
            {property.createdAt && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400 shrink-0">
                <Clock className="w-3 h-3" />
                {new Date(property.createdAt).toLocaleDateString('en-PK', {
                  day: 'numeric',
                  month: 'short',
                })}
              </span>
            )}
          </div>

          {/* Location */}
          <div className="flex items-center gap-1 text-xs font-semibold text-slate-500 mb-2">
            <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">
              {property.location?.area}, {property.location?.city}
            </span>
          </div>

          {/* Title */}
          <Link href={`/property/${property._id}`}>
            <h3 className="text-sm font-bold text-slate-800 group-hover:text-emerald-600 transition line-clamp-2 leading-snug mb-3.5">
              {property.title}
            </h3>
          </Link>

          {/* Specs Bar */}
          <div className="grid grid-cols-3 gap-1.5 py-2.5 px-3 bg-slate-50 rounded-2xl text-[11px] font-bold text-slate-700 mb-4 border border-slate-100">
            {property.bedrooms !== undefined && property.bedrooms > 0 ? (
              <div className="flex items-center gap-1.5">
                <Bed className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{property.bedrooms} Beds</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-slate-500">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="capitalize truncate">{property.propertyType?.replace('_', ' ')}</span>
              </div>
            )}

            {property.bathrooms !== undefined && property.bathrooms > 0 ? (
              <div className="flex items-center gap-1.5">
                <Bath className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{property.bathrooms} Baths</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Approved</span>
              </div>
            )}

            <div className="flex items-center gap-1.5 justify-end">
              <Maximize className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="capitalize truncate">
                {property.areaSize} {property.areaUnit}
              </span>
            </div>
          </div>
        </div>

        {/* Seller Info + Actionable Contact Buttons */}
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-[11px] shrink-0">
              {property.agency?.agencyName?.charAt(0) || property.user?.name?.charAt(0) || 'L'}
            </div>
            <span className="text-xs font-bold text-slate-600 truncate">
              {property.agency?.agencyName || property.user?.name || 'Verified Partner'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <a
              href={`tel:${sellerPhone}`}
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-900 text-slate-800 hover:text-white text-xs font-bold transition"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call</span>
            </a>

            <a
              href={`https://wa.me/${sanitizedWhatsApp}?text=${encodeURIComponent(
                `Hello, I am interested in your property on LandMarkPK: "${property.title}" (${property.displayPrice})`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-sm"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
