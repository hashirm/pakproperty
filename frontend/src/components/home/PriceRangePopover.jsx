'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

// Visual histogram bar heights (20 bars) mimicking typical Pakistani property price distribution
const HISTOGRAM_BARS = [
  16, 20, 26, 36, 48, 62, 74, 88, 96, 100, 96, 86, 76, 66, 56, 46, 38, 30, 22, 16,
];

const SALE_CONFIG = {
  min: 0,
  max: 150000000, // 15 Crore
  step: 500000, // 5 Lakh
  quickPicks: [
    { label: 'Under 50 Lakh', min: 0, max: 5000000 },
    { label: '50L – 1 Cr', min: 5000000, max: 10000000 },
    { label: '1 – 3 Cr', min: 10000000, max: 30000000 },
    { label: '3 – 5 Cr', min: 30000000, max: 50000000 },
    { label: 'Above 5 Cr', min: 50000000, max: 150000000 },
  ],
};

const RENT_CONFIG = {
  min: 0,
  max: 1000000, // 10 Lakh / mo
  step: 5000, // 5,000 PKR
  quickPicks: [
    { label: 'Under 50K', min: 0, max: 50000 },
    { label: '50K – 1 Lakh', min: 50000, max: 100000 },
    { label: '1 – 2 Lakh', min: 100000, max: 200000 },
    { label: '2 – 4 Lakh', min: 200000, max: 400000 },
    { label: 'Above 4 Lakh', min: 400000, max: 1000000 },
  ],
};

function formatShortPKR(val, isMaxBound = false, maxCap = 150000000) {
  if (!val || val <= 0) return 'Any';
  if (isMaxBound && val >= maxCap) return 'Any';
  if (val >= 10000000) {
    const cr = val / 10000000;
    return `PKR ${Number.isInteger(cr) ? cr : cr.toFixed(2).replace(/\.?0+$/, '')} Crore`;
  }
  if (val >= 100000) {
    const lakh = val / 100000;
    return `PKR ${Number.isInteger(lakh) ? lakh : lakh.toFixed(1).replace(/\.0$/, '')} Lakh`;
  }
  return `PKR ${val.toLocaleString('en-PK')}`;
}

function formatCompactTrigger(minVal, maxVal, config) {
  const hasMin = minVal > config.min;
  const hasMax = maxVal > 0 && maxVal < config.max;

  if (!hasMin && !hasMax) return 'Price (PKR)';

  const shortNum = (v) => {
    if (v >= 10000000) return `${(v / 10000000).toFixed(2).replace(/\.?0+$/, '')} Cr`;
    if (v >= 100000) return `${(v / 100000).toFixed(1).replace(/\.0$/, '')} L`;
    return `${Math.round(v / 1000)}K`;
  };

  if (hasMin && hasMax) return `${shortNum(minVal)} – ${shortNum(maxVal)}`;
  if (hasMin) return `Above ${shortNum(minVal)}`;
  return `Under ${shortNum(maxVal)}`;
}

export function PriceRangePopover({
  purpose = 'sale',
  minPrice,
  maxPrice,
  onChange,
}) {
  const config = purpose === 'rent' ? RENT_CONFIG : SALE_CONFIG;
  const [isOpen, setIsOpen] = useState(false);
  const [draftMin, setDraftMin] = useState(minPrice ? Number(minPrice) : config.min);
  const [draftMax, setDraftMax] = useState(maxPrice ? Number(maxPrice) : config.max);
  const containerRef = useRef(null);

  // Sync draft values when purpose or external values change
  useEffect(() => {
    const parsedMin = minPrice ? Math.min(Number(minPrice), config.max) : config.min;
    const parsedMax = maxPrice ? Math.min(Number(maxPrice), config.max) : config.max;
    setDraftMin(parsedMin);
    setDraftMax(parsedMax > parsedMin ? parsedMax : config.max);
  }, [purpose, minPrice, maxPrice, config.min, config.max]);

  // Close popover on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const minPercent = ((draftMin - config.min) / (config.max - config.min)) * 100;
  const maxPercent = ((draftMax - config.min) / (config.max - config.min)) * 100;

  const handleMinSlider = (e) => {
    const val = Math.min(Number(e.target.value), draftMax - config.step);
    setDraftMin(val);
  };

  const handleMaxSlider = (e) => {
    const val = Math.max(Number(e.target.value), draftMin + config.step);
    setDraftMax(val);
  };

  const handleQuickPick = (pick) => {
    setDraftMin(pick.min);
    setDraftMax(pick.max);
  };

  const handleReset = () => {
    setDraftMin(config.min);
    setDraftMax(config.max);
    onChange('', '');
  };

  const handleApply = () => {
    const outMin = draftMin > config.min ? String(draftMin) : '';
    const outMax = draftMax < config.max ? String(draftMax) : '';
    onChange(outMin, outMax);
    setIsOpen(false);
  };

  const triggerText = formatCompactTrigger(
    minPrice ? Number(minPrice) : config.min,
    maxPrice ? Number(maxPrice) : config.max,
    config
  );
  const hasActiveFilter = Boolean(minPrice || maxPrice);

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger Field */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 px-3.5 py-3 text-sm font-semibold rounded-xl border transition text-left ${
          isOpen
            ? 'bg-white border-slate-900 ring-1 ring-slate-900 text-slate-900'
            : hasActiveFilter
            ? 'bg-emerald-50/70 border-emerald-500 text-emerald-800'
            : 'bg-slate-50 hover:bg-slate-100/80 border-slate-200 text-slate-700'
        }`}
      >
        <span className="truncate">{triggerText}</span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-slate-500 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-slate-900' : ''
          }`}
        />
      </button>

      {/* Popover Panel */}
      {isOpen && (
        <div className="absolute left-0 sm:left-1/2 sm:-translate-x-1/2 top-full mt-2.5 w-[310px] sm:w-[360px] bg-white rounded-3xl shadow-2xl border border-slate-200 p-5 z-50">
          <p className="text-[11px] font-black uppercase tracking-wider text-slate-500 mb-4">
            Price Range ({purpose === 'rent' ? 'PKR / Month' : 'PKR'})
          </p>

          {/* Histogram + Dual Range Slider */}
          <div className="relative pt-2 pb-4 px-1">
            {/* Distribution Bars */}
            <div className="flex items-end justify-between gap-1 h-12 mb-1">
              {HISTOGRAM_BARS.map((height, idx) => {
                const barPos = ((idx + 0.5) / HISTOGRAM_BARS.length) * 100;
                const isSelected = barPos >= minPercent && barPos <= maxPercent;
                return (
                  <div
                    key={idx}
                    style={{ height: `${height}%` }}
                    className={`flex-1 rounded-t-sm transition-colors duration-150 ${
                      isSelected ? 'bg-emerald-500' : 'bg-slate-200'
                    }`}
                  />
                );
              })}
            </div>

            {/* Dual Range Track */}
            <div className="relative h-5 flex items-center">
              <div className="w-full h-1.5 bg-slate-200 rounded-full relative">
                <div
                  className="absolute h-full bg-emerald-600 rounded-full"
                  style={{
                    left: `${minPercent}%`,
                    width: `${Math.max(0, maxPercent - minPercent)}%`,
                  }}
                />
              </div>

              {/* Min Thumb */}
              <input
                type="range"
                min={config.min}
                max={config.max}
                step={config.step}
                value={draftMin}
                onChange={handleMinSlider}
                aria-label="Minimum price"
                className="price-range-thumb absolute inset-0 w-full appearance-none bg-transparent pointer-events-none z-20"
              />

              {/* Max Thumb */}
              <input
                type="range"
                min={config.min}
                max={config.max}
                step={config.step}
                value={draftMax}
                onChange={handleMaxSlider}
                aria-label="Maximum price"
                className="price-range-thumb absolute inset-0 w-full appearance-none bg-transparent pointer-events-none z-30"
              />
            </div>
          </div>

          {/* Minimum / Maximum Readout Boxes */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Minimum
              </label>
              <div className="px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-900 truncate">
                {formatShortPKR(draftMin, false, config.max)}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Maximum
              </label>
              <div className="px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-900 truncate">
                {formatShortPKR(draftMax, true, config.max)}
              </div>
            </div>
          </div>

          {/* Quick Picks */}
          <div className="mb-5">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
              Quick Picks
            </p>
            <div className="flex flex-wrap gap-1.5">
              {config.quickPicks.map((pick) => {
                const isActive = draftMin === pick.min && draftMax === pick.max;
                return (
                  <button
                    key={pick.label}
                    type="button"
                    onClick={() => handleQuickPick(pick)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                      isActive
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                        : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-400 hover:text-emerald-700'
                    }`}
                  >
                    {pick.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer: Reset & Apply */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-bold text-slate-500 hover:text-slate-900 px-2 py-1.5 transition"
            >
              Reset
            </button>

            <button
              type="button"
              onClick={handleApply}
              className="px-5 py-2 bg-slate-900 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl shadow-sm transition"
            >
              Apply
            </button>
          </div>
        </div>
      )}

      {/* Custom Thumb Styling for Dual Slider */}
      <style jsx>{`
        .price-range-thumb::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          pointer-events: auto;
          width: 20px;
          height: 20px;
          border-radius: 9999px;
          background: #ffffff;
          border: 2px solid #059669;
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.2);
          cursor: pointer;
        }
        .price-range-thumb::-moz-range-thumb {
          pointer-events: auto;
          width: 20px;
          height: 20px;
          border-radius: 9999px;
          background: #ffffff;
          border: 2px solid #059669;
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.2);
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}
