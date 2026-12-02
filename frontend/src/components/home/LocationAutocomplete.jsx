'use client';

import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Search, X } from 'lucide-react';
import { getAreaSuggestions } from '@/lib/pakistaniLocations';

function HighlightMatch({ text, query }) {
  const trimmed = (query || '').trim();
  if (!trimmed) return <span>{text}</span>;

  const lowerText = text.toLowerCase();
  const lowerQuery = trimmed.toLowerCase();
  const matchIndex = lowerText.indexOf(lowerQuery);

  if (matchIndex === -1) return <span>{text}</span>;

  const before = text.slice(0, matchIndex);
  const match = text.slice(matchIndex, matchIndex + trimmed.length);
  const after = text.slice(matchIndex + trimmed.length);

  return (
    <span>
      {before}
      <strong className="text-emerald-700 font-black">{match}</strong>
      {after}
    </span>
  );
}

export function LocationAutocomplete({
  city,
  value,
  onChange,
  placeholder,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const wrapperRef = useRef(null);

  const suggestions = getAreaSuggestions(city, value, 8);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
        setHighlightedIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setHighlightedIndex(-1);
  }, [value, city]);

  const selectSuggestion = (areaName) => {
    onChange(areaName);
    setIsOpen(false);
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (e) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter' && isOpen && highlightedIndex >= 0 && suggestions[highlightedIndex]) {
      e.preventDefault();
      selectSuggestion(suggestions[highlightedIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setHighlightedIndex(-1);
    }
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={value}
        onFocus={() => setIsOpen(true)}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={isOpen}
        aria-autocomplete="list"
        className="w-full pl-10 pr-9 py-3.5 text-sm font-medium text-slate-900 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none placeholder:text-slate-400 transition"
      />

      {value && (
        <button
          type="button"
          onClick={() => {
            onChange('');
            setIsOpen(true);
          }}
          aria-label="Clear location"
          className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Zameen-style Autocomplete Dropdown */}
      {isOpen && (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50"
        >
          <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              {value.trim()
                ? `Matching Areas in ${city}`
                : `Popular Areas in ${city}`}
            </span>
            <span className="text-[10px] font-semibold text-emerald-600">
              {suggestions.length} {suggestions.length === 1 ? 'area' : 'areas'}
            </span>
          </div>

          {suggestions.length === 0 ? (
            <div className="px-4 py-4 text-xs text-slate-500 text-center">
              No preset area matched &ldquo;{value}&rdquo; in {city}. Press{' '}
              <strong className="text-slate-700">Search Properties</strong> to search anyway.
            </div>
          ) : (
            <ul className="max-h-72 overflow-y-auto divide-y divide-slate-100/80">
              {suggestions.map((areaName, idx) => {
                const isHighlighted = idx === highlightedIndex;
                return (
                  <li key={areaName} role="option" aria-selected={isHighlighted}>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        selectSuggestion(areaName);
                      }}
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left transition ${
                        isHighlighted
                          ? 'bg-emerald-50 text-emerald-900'
                          : 'bg-white hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            isHighlighted
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          <MapPin className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-xs sm:text-sm font-semibold truncate">
                          <HighlightMatch text={areaName} query={value} />
                        </span>
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400 shrink-0">
                        {city}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
