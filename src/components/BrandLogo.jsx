import React from 'react';

export default function BrandLogo({ className = 'w-8 h-8' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="FocusFlow Logo"
    >
      <rect width="40" height="40" rx="12" fill="url(#ff-grad)" fillOpacity="0.18" />
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="11"
        stroke="url(#ff-grad)"
        strokeOpacity="0.5"
        strokeWidth="1.5"
      />
      <circle cx="20" cy="20" r="9.5" stroke="url(#ff-grad)" strokeWidth="2.2" />
      <path
        d="M20 14.5V20L24 22.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="ff-grad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#818cf8" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
    </svg>
  );
}
