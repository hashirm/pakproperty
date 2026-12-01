import React from 'react';

export function BrandMark({ className = 'w-10 h-10' }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="landmarkpk-bg" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#059669" />
          <stop offset="1" stopColor="#047857" />
        </linearGradient>
        <linearGradient id="landmarkpk-accent" x1="16" y1="10" x2="34" y2="38" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#D1FAE5" />
        </linearGradient>
      </defs>

      {/* Rounded Badge Container */}
      <rect width="48" height="48" rx="13" fill="url(#landmarkpk-bg)" />

      {/* Outer Landmark Pin Silhouette */}
      <path
        d="M24 8C16.82 8 11 13.73 11 20.8C11 29.75 21.84 38.48 23.22 39.56C23.68 39.92 24.32 39.92 24.78 39.56C26.16 38.48 37 29.75 37 20.8C37 13.73 31.18 8 24 8Z"
        fill="url(#landmarkpk-accent)"
      />

      {/* Architectural Roofline & Skyline Cutout */}
      <path
        d="M17.5 22.2L24 16.5L30.5 22.2V29.5H26.2V24.8H21.8V29.5H17.5V22.2Z"
        fill="#065F46"
      />

      {/* Golden Sun / Crescent Accent Dot */}
      <circle cx="24" cy="12.2" r="1.7" fill="#F59E0B" />
    </svg>
  );
}

export function BrandLogo({ variant = 'light', showTagline = false }) {
  const isDark = variant === 'dark';

  return (
    <div className="flex items-center gap-2.5 group">
      <BrandMark className="w-10 h-10 shrink-0 drop-shadow-sm group-hover:scale-105 transition-transform duration-200" />
      <div>
        <div className="flex items-center">
          <span
            className={`text-2xl font-black tracking-tight ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}
          >
            LandMark
            <span className={isDark ? 'text-emerald-400' : 'text-emerald-600'}>PK</span>
          </span>
        </div>
        {showTagline && (
          <p className="text-[10px] tracking-wider text-slate-500 uppercase font-semibold">
            Homes • Plots • Commercial
          </p>
        )}
      </div>
    </div>
  );
}
