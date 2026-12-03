'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PriceRangePopover } from '@/components/home/PriceRangePopover';
import { LocationAutocomplete } from '@/components/home/LocationAutocomplete';
import {
  Search,
  MapPin,
  ChevronDown,
  ShieldCheck,
  Building2,
  Users,
  Sparkles,
} from 'lucide-react';

const PAK_CITIES = [
  'Islamabad',
  'Lahore',
  'Karachi',
  'Rawalpindi',
  'Peshawar',
  'Faisalabad',
  'Multan',
  'Quetta',
  'Abbottabad',
  'Gujranwala',
  'Sialkot',
];

const POPULAR_AREAS = {
  Islamabad: ['DHA Phase 2', 'Sector F-7', 'Bahria Town', 'Gulberg Greens', 'Park View City'],
  Lahore: ['DHA Phase 6', 'Bahria Town', 'Gulberg III', 'Johar Town', 'Model Town'],
  Karachi: ['DHA Phase 6', 'Clifton', 'Bahria Town Karachi', 'PECHS', 'Gulshan-e-Iqbal'],
  Rawalpindi: ['Bahria Town Phase 8', 'Chaklala Scheme 3', 'Saddar', 'Bahria Town Phase 4'],
  Peshawar: ['Hayatabad', 'University Town', 'DHA Peshawar', 'Regi Model Town'],
};

const PROPERTY_TYPES = [
  { label: 'All Property Types', value: '' },
  { label: 'Houses', value: 'house' },
  { label: 'Flats & Apartments', value: 'flat' },
  { label: 'Upper Portion', value: 'upper_portion' },
  { label: 'Lower Portion', value: 'lower_portion' },
  { label: 'Farm House', value: 'farm_house' },
  { label: 'Room', value: 'room' },
  { label: 'Residential Plot', value: 'residential_plot' },
  { label: 'Commercial Plot', value: 'commercial_plot' },
  { label: 'Commercial Office', value: 'office' },
  { label: 'Shop', value: 'shop' },
  { label: 'Building / Plaza', value: 'building' },
];

const AREA_OPTIONS = [
  { label: 'Area (Marla)', value: '' },
  { label: '5 Marla', value: '5 Marla' },
  { label: '7 Marla', value: '7 Marla' },
  { label: '10 Marla', value: '10 Marla' },
  { label: '1 Kanal', value: '1 Kanal' },
  { label: '2 Kanal', value: '2 Kanal' },
];

export const HeroSearch = () => {
  const router = useRouter();
  const [purpose, setPurpose] = useState('sale');
  const [city, setCity] = useState('Islamabad');
  const [locationQuery, setLocationQuery] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [areaSizeFilter, setAreaSizeFilter] = useState('');
  const [bedrooms, setBedrooms] = useState('');

  const handlePurposeChange = (nextPurpose) => {
    setPurpose(nextPurpose);
    setMinPrice('');
    setMaxPrice('');
  };

  const handleSearch = (e) => {
    e.preventDefault();

    if (purpose === 'projects') {
      router.push(`/projects?city=${encodeURIComponent(city)}`);
      return;
    }

    const basePath = purpose === 'rent' ? '/properties-for-rent' : '/properties-for-sale';
    const params = new URLSearchParams();

    if (city) params.append('city', city);
    const combinedSearch = [locationQuery, areaSizeFilter].filter(Boolean).join(' ');
    if (combinedSearch) params.append('search', combinedSearch);
    if (propertyType) params.append('propertyType', propertyType);
    if (minPrice) params.append('minPrice', minPrice);
    if (maxPrice) params.append('maxPrice', maxPrice);
    if (bedrooms) params.append('bedrooms', bedrooms);

    const queryString = params.toString();
    router.push(`${basePath}${queryString ? `?${queryString}` : ''}`);
  };

  const quickAreas = POPULAR_AREAS[city] || ['DHA', 'Bahria Town', 'Main Boulevard'];

  return (
    <section className="relative bg-slate-950 py-14 sm:py-20 lg:py-24">
      {/* Architectural Hero Background Image (isolated overflow-hidden so popovers never clip) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 scale-105"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/85 via-slate-900/80 to-slate-950/95" />
      </div>

      <div className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Headline */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold px-3.5 py-1.5 rounded-full mb-5 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Pakistan&apos;s Smart &amp; Verified Real Estate Portal</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-black text-white tracking-tight leading-[1.1] mb-4">
            Buy, Rent &amp; Invest in{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
              Verified Properties
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Explore CDA sectors, DHA phases, Bahria Town, and approved housing societies across Pakistan with transparent PKR pricing.
          </p>
        </div>

        {/* Clean 2-Row Search Card with Integrated Price Range Popover */}
        <div className="max-w-5xl mx-auto">
          {/* Purpose Tabs */}
          <div className="flex justify-center sm:justify-start gap-2 mb-3">
            {[
              { id: 'sale', label: 'BUY' },
              { id: 'rent', label: 'RENT' },
              { id: 'projects', label: 'NEW PROJECTS' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handlePurposeChange(tab.id)}
                className={`px-6 py-2.5 rounded-xl text-xs sm:text-sm font-black tracking-wide transition-all ${
                  purpose === tab.id
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20 backdrop-blur-md border border-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Card */}
          <div className="bg-white rounded-3xl shadow-2xl shadow-slate-950/50 p-4 sm:p-5 border border-white/20">
            <form onSubmit={handleSearch} className="space-y-3">
              {/* Row 1: City + Location Search + Search Button */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
                <div className="lg:col-span-3 relative">
                  <MapPin className="w-4 h-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={city}
                    onChange={(e) => {
                      setCity(e.target.value);
                      setLocationQuery('');
                    }}
                    aria-label="Select City"
                    className="w-full pl-9 pr-9 py-3.5 text-sm font-bold text-slate-900 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none appearance-none transition"
                  >
                    {PAK_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}, PK
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <div className="lg:col-span-6">
                  <LocationAutocomplete
                    city={city}
                    value={locationQuery}
                    onChange={setLocationQuery}
                    placeholder={`Search Location in ${city} (e.g. ${quickAreas[0]}, ${quickAreas[1]})`}
                  />
                </div>

                <div className="lg:col-span-3 sm:col-span-2">
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm py-3.5 px-6 rounded-xl shadow-lg shadow-emerald-600/30 transition transform active:scale-[0.98]"
                  >
                    <Search className="w-4 h-4" />
                    <span>Search Properties</span>
                  </button>
                </div>
              </div>

              {/* Row 2: Property Type + Single Price (PKR) Popover + Area (Marla) + Beds */}
              {purpose !== 'projects' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {/* Property Type */}
                  <div className="relative">
                    <select
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value)}
                      aria-label="Property Type"
                      className="w-full pl-3.5 pr-9 py-3 text-sm font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none appearance-none transition"
                    >
                      {PROPERTY_TYPES.map((pt) => (
                        <option key={pt.value} value={pt.value}>
                          {pt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>

                  {/* Single Price (PKR) Popover with Histogram Slider & Quick Picks */}
                  <PriceRangePopover
                    purpose={purpose}
                    minPrice={minPrice}
                    maxPrice={maxPrice}
                    onChange={(nextMin, nextMax) => {
                      setMinPrice(nextMin);
                      setMaxPrice(nextMax);
                    }}
                  />

                  {/* Area (Marla) */}
                  <div className="relative">
                    <select
                      value={areaSizeFilter}
                      onChange={(e) => setAreaSizeFilter(e.target.value)}
                      aria-label="Area Size"
                      className="w-full pl-3.5 pr-9 py-3 text-sm font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none appearance-none transition"
                    >
                      {AREA_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>

                  {/* Beds */}
                  <div className="relative">
                    <select
                      value={bedrooms}
                      onChange={(e) => setBedrooms(e.target.value)}
                      aria-label="Bedrooms"
                      className="w-full pl-3.5 pr-9 py-3 text-sm font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none appearance-none transition"
                    >
                      <option value="">Beds</option>
                      <option value="1">1+ Bed</option>
                      <option value="2">2+ Beds</option>
                      <option value="3">3+ Beds</option>
                      <option value="4">4+ Beds</option>
                      <option value="5">5+ Beds</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              )}

              {/* Popular Society Quick Chips */}
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 mr-1">Popular in {city}:</span>
                {quickAreas.map((areaName) => (
                  <button
                    key={areaName}
                    type="button"
                    onClick={() => setLocationQuery(areaName)}
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition ${
                      locationQuery === areaName
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-emerald-700'
                    }`}
                  >
                    {areaName}
                  </button>
                ))}
              </div>
            </form>
          </div>
        </div>

        {/* Trust Metrics Bar */}
        <div className="max-w-4xl mx-auto mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          {[
            { icon: ShieldCheck, title: '100% Moderated', sub: 'Admin-verified listings' },
            { icon: Building2, title: '11+ Major Cities', sub: 'CDA, DHA & Bahria Town' },
            { icon: Users, title: 'Verified Agencies', sub: 'Direct Call & WhatsApp' },
            { icon: Sparkles, title: 'Smart AI Support', sub: '24/7 property guidance' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center justify-center gap-2.5 bg-white/5 border border-white/10 rounded-2xl px-3 py-2.5 backdrop-blur-sm"
              >
                <Icon className="w-4 h-4 text-emerald-400 shrink-0" />
                <div className="text-left">
                  <p className="text-xs font-bold text-white leading-tight">{item.title}</p>
                  <p className="text-[10px] text-slate-400">{item.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
