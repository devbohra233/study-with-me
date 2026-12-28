import React from 'react';

export default function BrandLogo({ className = 'w-8 h-8' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="RienvaStudy Logo"
    >
      <rect width="40" height="40" rx="12" fill="url(#rs-bg)" />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="11.25"
        stroke="url(#rs-stroke)"
        strokeOpacity="0.55"
        strokeWidth="1.5"
      />
      {/* Stylized minimal "R" + rising focus mark */}
      <path
        d="M14 29V11H21.5C24.8137 11 27.5 13.4624 27.5 16.5C27.5 19.5376 24.8137 22 21.5 22H14"
        stroke="url(#rs-stroke)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 22L27 29"
        stroke="#e0f2fe"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="27" cy="12" r="2.2" fill="#38bdf8" />
      <defs>
        <linearGradient id="rs-bg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1e1b4b" />
          <stop offset="1" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="rs-stroke" x1="10" y1="8" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#a5b4fc" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
    </svg>
  );
}
