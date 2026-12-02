'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Home, Map, Building2, ArrowRight } from 'lucide-react';

const CATEGORY_CARDS = [
  {
    id: 'homes',
    title: 'Homes',
    subtitle: 'Houses, Flats & Portions',
    icon: Home,
    accent: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    tabs: {
      Popular: [
        { label: '5 Marla', sub: 'Houses', href: '/properties-for-sale?propertyType=house&search=5+Marla' },
        { label: '10 Marla', sub: 'Houses', href: '/properties-for-sale?propertyType=house&search=10+Marla' },
        { label: '1 Kanal', sub: 'Houses', href: '/properties-for-sale?propertyType=house&search=Kanal' },
        { label: 'New', sub: 'Houses', href: '/properties-for-sale?propertyType=house' },
        { label: '2 Bed', sub: 'Flats', href: '/properties-for-sale?propertyType=flat&bedrooms=2' },
        { label: 'For Rent', sub: 'Homes', href: '/properties-for-rent?category=home' },
      ],
      Type: [
        { label: 'Houses', sub: 'For Sale', href: '/properties-for-sale?propertyType=house' },
        { label: 'Flats', sub: 'Apartments', href: '/properties-for-sale?propertyType=flat' },
        { label: 'Upper', sub: 'Portions', href: '/properties-for-rent?propertyType=upper_portion' },
        { label: 'Lower', sub: 'Portions', href: '/properties-for-rent?propertyType=lower_portion' },
        { label: 'Farm', sub: 'Houses', href: '/properties-for-sale?propertyType=farm_house' },
        { label: 'Penthouses', sub: 'Luxury', href: '/properties-for-sale?propertyType=penthouse' },
      ],
    },
  },
  {
    id: 'plots',
    title: 'Plots',
    subtitle: 'Residential & Commercial',
    icon: Map,
    accent: 'text-amber-600 bg-amber-50 border-amber-100',
    tabs: {
      Popular: [
        { label: '5 Marla', sub: 'Res. Plots', href: '/properties-for-sale?propertyType=residential_plot&search=5+Marla' },
        { label: '10 Marla', sub: 'Res. Plots', href: '/properties-for-sale?propertyType=residential_plot&search=10+Marla' },
        { label: '1 Kanal', sub: 'Res. Plots', href: '/properties-for-sale?propertyType=residential_plot&search=Kanal' },
        { label: 'DHA', sub: 'Plots', href: '/properties-for-sale?category=plot&search=DHA' },
        { label: 'Bahria', sub: 'Plots', href: '/properties-for-sale?category=plot&search=Bahria' },
        { label: 'Commercial', sub: 'Plots', href: '/properties-for-sale?propertyType=commercial_plot' },
      ],
      Type: [
        { label: 'Residential', sub: 'Plots', href: '/properties-for-sale?propertyType=residential_plot' },
        { label: 'Commercial', sub: 'Plots', href: '/properties-for-sale?propertyType=commercial_plot' },
        { label: 'Plot Files', sub: 'Installments', href: '/properties-for-sale?propertyType=plot_file' },
        { label: 'Agricultural', sub: 'Land', href: '/properties-for-sale?propertyType=agricultural_land' },
        { label: 'Islamabad', sub: 'Plots', href: '/properties-for-sale/islamabad?category=plot' },
        { label: 'Lahore', sub: 'Plots', href: '/properties-for-sale/lahore?category=plot' },
      ],
    },
  },
  {
    id: 'commercial',
    title: 'Commercial',
    subtitle: 'Offices, Shops & Plazas',
    icon: Building2,
    accent: 'text-blue-600 bg-blue-50 border-blue-100',
    tabs: {
      Popular: [
        { label: 'Offices', sub: 'For Rent', href: '/properties-for-rent?propertyType=office' },
        { label: 'Shops', sub: 'For Sale', href: '/properties-for-sale?propertyType=shop' },
        { label: 'Plazas', sub: 'Buildings', href: '/properties-for-sale?propertyType=building' },
        { label: 'Gulberg', sub: 'Commercial', href: '/properties-for-sale?category=commercial&search=Gulberg' },
        { label: 'Blue Area', sub: 'Offices', href: '/properties-for-rent?category=commercial&city=Islamabad' },
        { label: 'Warehouses', sub: 'Industrial', href: '/properties-for-rent?propertyType=warehouse' },
      ],
      Type: [
        { label: 'Offices', sub: 'Workspace', href: '/properties-for-sale?propertyType=office' },
        { label: 'Shops', sub: 'Retail', href: '/properties-for-sale?propertyType=shop' },
        { label: 'Buildings', sub: 'Plazas', href: '/properties-for-sale?propertyType=building' },
        { label: 'Warehouses', sub: 'Storage', href: '/properties-for-sale?propertyType=warehouse' },
        { label: 'For Rent', sub: 'Commercial', href: '/properties-for-rent?category=commercial' },
        { label: 'All', sub: 'Commercial', href: '/properties-for-sale?category=commercial' },
      ],
    },
  },
];

export const BrowseCategories = () => {
  const [activeTabs, setActiveTabs] = useState({
    homes: 'Popular',
    plots: 'Popular',
    commercial: 'Popular',
  });

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-emerald-600">
            Quick Discovery
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-0.5">
            Browse Properties by Category
          </h2>
        </div>
        <Link
          href="/properties-for-sale"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700"
        >
          <span>Explore All Listings</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {CATEGORY_CARDS.map((card) => {
          const Icon = card.icon;
          const activeTab = activeTabs[card.id];
          const items = card.tabs[activeTab] || [];

          return (
            <div
              key={card.id}
              className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm hover:shadow-lg transition-all duration-300"
            >
              {/* Card Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${card.accent}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900 leading-tight">{card.title}</h3>
                    <p className="text-[11px] text-slate-500 font-medium">{card.subtitle}</p>
                  </div>
                </div>
              </div>

              {/* Sub-tabs */}
              <div className="flex gap-4 border-b border-slate-100 mb-4">
                {Object.keys(card.tabs).map((tabName) => (
                  <button
                    key={tabName}
                    type="button"
                    onClick={() =>
                      setActiveTabs((prev) => ({
                        ...prev,
                        [card.id]: tabName,
                      }))
                    }
                    className={`pb-2 text-xs font-bold border-b-2 transition ${
                      activeTab === tabName
                        ? 'border-emerald-600 text-emerald-700'
                        : 'border-transparent text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    {tabName}
                  </button>
                ))}
              </div>

              {/* Quick Filter Grid */}
              <div className="grid grid-cols-3 gap-2.5">
                {items.map((item) => (
                  <Link
                    key={item.label + item.sub}
                    href={item.href}
                    className="group p-3 rounded-2xl border border-slate-200/80 hover:border-emerald-400 bg-slate-50/70 hover:bg-emerald-50/60 text-center transition"
                  >
                    <p className="text-xs font-black text-slate-800 group-hover:text-emerald-700 truncate">
                      {item.label}
                    </p>
                    <p className="text-[10px] font-semibold text-slate-500 truncate mt-0.5">
                      {item.sub}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
