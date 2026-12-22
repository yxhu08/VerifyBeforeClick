import React from 'react';

/**
 * Abstract holographic AI security core rendered subtly behind the hero checker.
 * Keeps visual sophistication high without distracting from the primary input.
 */
export const HeroVisual: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Ambient deep cyan & electric blue gradients */}
      <div className="absolute -top-24 left-1/2 h-[480px] w-[780px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(40,117,199,0.22)_0%,rgba(57,198,232,0.08)_42%,transparent_72%)] blur-3xl" />
      <div className="absolute top-36 right-[-10%] h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(57,198,232,0.14)_0%,transparent_70%)] blur-2xl" />

      {/* Holographic orbital AI core positioned gracefully behind/right of the console */}
      <div className="absolute top-20 left-1/2 h-[540px] w-[540px] -translate-x-1/2 opacity-45 sm:h-[660px] sm:w-[660px] lg:left-[72%] lg:top-24 lg:opacity-55">
        <svg viewBox="0 0 500 500" fill="none" className="h-full w-full">
          <defs>
            <radialGradient id="coreHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#39C6E8" stopOpacity="0.24" />
              <stop offset="48%" stopColor="#2875C7" stopOpacity="0.09" />
              <stop offset="100%" stopColor="#080A0F" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#39C6E8" stopOpacity="0.55" />
              <stop offset="50%" stopColor="#2875C7" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#39C6E8" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          <circle cx="250" cy="250" r="225" fill="url(#coreHalo)" />

          {/* Outer rotating segmented ring */}
          <g className="origin-center animate-spin-slow" style={{ transformOrigin: '250px 250px' }}>
            <circle
              cx="250"
              cy="250"
              r="212"
              stroke="url(#ringGrad)"
              strokeWidth="1"
              strokeDasharray="10 14 3 14"
            />
            <circle cx="250" cy="38" r="3.5" fill="#39C6E8" fillOpacity="0.85" />
            <circle cx="462" cy="250" r="2.5" fill="#2875C7" fillOpacity="0.85" />
            <circle cx="96" cy="398" r="3" fill="#39C6E8" fillOpacity="0.6" />
          </g>

          {/* Mid counter-rotating architectural ring */}
          <g className="origin-center animate-spin-reverse" style={{ transformOrigin: '250px 250px' }}>
            <circle
              cx="250"
              cy="250"
              r="164"
              stroke="#39C6E8"
              strokeOpacity="0.24"
              strokeWidth="1.2"
              strokeDasharray="48 18 8 18"
            />
            <path
              d="M250 74V94M250 406V426M74 250H94M406 250H426"
              stroke="#39C6E8"
              strokeOpacity="0.35"
              strokeWidth="1.2"
            />
          </g>

          {/* Inner pulse ring */}
          <g className="animate-pulse-glow" style={{ transformOrigin: '250px 250px' }}>
            <circle
              cx="250"
              cy="250"
              r="112"
              stroke="#2875C7"
              strokeOpacity="0.35"
              strokeWidth="1.4"
            />
            <circle
              cx="250"
              cy="250"
              r="76"
              stroke="#39C6E8"
              strokeOpacity="0.28"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
          </g>

          {/* Central geometric security node */}
          <path
            d="M250 198L292 216.5V252.5C292 279.5 274.2 301.2 250 310C225.8 301.2 208 279.5 208 252.5V216.5L250 198Z"
            stroke="#39C6E8"
            strokeOpacity="0.48"
            strokeWidth="1.5"
            fill="#101827"
            fillOpacity="0.35"
          />
          <circle cx="250" cy="252" r="11" stroke="#39C6E8" strokeOpacity="0.65" strokeWidth="1.4" />
          <circle cx="250" cy="252" r="3.5" fill="#39C6E8" fillOpacity="0.9" />
        </svg>
      </div>
    </div>
  );
};
