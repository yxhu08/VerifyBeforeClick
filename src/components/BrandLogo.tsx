import React from 'react';
import { BRAND_NAME } from '../data/platformData';

interface BrandLogoProps {
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '' }) => {
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#39C6E8]/35 bg-[#101827]/90 shadow-[0_0_20px_rgba(57,198,232,0.18)]">
        <svg
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="h-5 w-5"
        >
          <path
            d="M16 3L26 7.4V15.4C26 21.8 21.7 26.9 16 29C10.3 26.9 6 21.8 6 15.4V7.4L16 3Z"
            stroke="#39C6E8"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M11.8 16.2L14.7 19L20.5 13.2"
            stroke="#F2F4F7"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24.5" cy="7.5" r="2" fill="#39C6E8" />
        </svg>
      </span>
      <span className="font-display text-lg font-semibold tracking-tight text-[#F2F4F7]">
        {BRAND_NAME}
      </span>
    </span>
  );
};
